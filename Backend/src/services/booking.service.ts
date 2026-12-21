import { prisma } from "../configs/db.config";
import { ConflictError, NotFoundError, ValidationError } from "../errors";
import { BookingStatus, Prisma, Role } from "../generated/prisma/client";
import { logger } from "../libs/logger";
import { generateBookingId } from "../utils/booking.id.generator";
import { deleteImageFromCloudinary, uploadImageToCloudinary } from "../utils/cloudinary";
import { addUtcDays, getStayDates, toUtcDateOnly, toWibDateOnly } from "../utils/date.utils";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.utils";
import type { BookingInput, GetCustomerTransactionsQuery } from "../validations/booking.validation";

export async function bookingService(userId: string, data: BookingInput) {
  const { roomId, checkInDate, durationNights } = data;

  const now = new Date();
  const today = toWibDateOnly(now);
  const normalizedCheckIn = toUtcDateOnly(checkInDate);

  if (normalizedCheckIn < today) {
    throw new ValidationError("Check-in date cannot be in the past.");
  }

  const stayDates = getStayDates(normalizedCheckIn, durationNights);
  const lastNight = stayDates.at(-1)!;
  const checkOutDate = addUtcDays(normalizedCheckIn, durationNights);

  return await prisma.$transaction(
    async (trx) => {
      const room = await trx.room.findUnique({
        where: {
          id: roomId,
        },
      });

      if (!room) {
        throw new NotFoundError("Room does not exist");
      }

      const isRoomBlocked = await trx.roomBlockedDate.findFirst({
        where: {
          roomId,
          date: {
            in: stayDates,
          },
        },
      });

      if (isRoomBlocked) {
        const errorMessage = `Room is not available ${durationNights !== 1 ? "in this range" : "on this selected date"}`;
        throw new ConflictError(errorMessage);
      }

      const activeBookings = await trx.booking.findMany({
        where: {
          roomId,
          checkInDate: {
            lt: checkOutDate,
          },
          status: {
            not: "CANCELED",
          },
          OR: [
            {
              status: {
                not: "WAITING_FOR_PAYMENT",
              },
            },
            {
              paymentDeadline: {
                gt: now,
              },
            },
          ],
        },
        select: {
          checkInDate: true,
          durationNights: true,
        },
      });

      const hasOverlaps = activeBookings.some((booking) => {
        const existingCheckOut = addUtcDays(booking.checkInDate, booking.durationNights);
        return existingCheckOut > normalizedCheckIn;
      });

      if (hasOverlaps) {
        const errorMessage = `Room is already booked ${durationNights !== 1 ? "in this range" : "on this selected date"}`;
        throw new ConflictError(errorMessage);
      }

      const peakSeasonRates = await trx.peakSeasonRate.findMany({
        where: {
          roomId,
          startDate: {
            lte: lastNight,
          },
          endDate: {
            gte: normalizedCheckIn,
          },
        },
        orderBy: {
          startDate: "desc",
        },
      });

      const totalPrice = stayDates.reduce((sum, date) => {
        const peakSeason = peakSeasonRates.find(
          (rate) => rate.startDate <= date && rate.endDate >= date,
        );

        if (!peakSeason) {
          return sum + room.basePrice;
        }

        if (peakSeason.adjustmentType === "PERCENTAGE") {
          return (
            sum + Math.round(room.basePrice + (room.basePrice * peakSeason.adjustmentValue) / 100)
          );
        }

        return sum + room.basePrice + peakSeason.adjustmentValue;
      }, 0);

      const paymentDeadline = new Date(now.getTime() + 2 * 60 * 60 * 1000);

      return await trx.booking.create({
        data: {
          userId,
          roomId,
          checkInDate: normalizedCheckIn,
          durationNights,
          totalPrice,
          orderNumber: generateBookingId(),
          paymentDeadline,
        },
      });
    },
    {
      isolationLevel: "Serializable",
    },
  );
}

export async function getCustomerBookingsService(
  userId: string,
  query: Partial<GetCustomerTransactionsQuery> = {},
) {
  const { page = 1, limit = 10, status, bookingDate, orderNumber } = query;
  const { skip, take } = getPaginationParams(page, limit);

  const where: Prisma.BookingWhereInput = {
    userId,
    ...(status && {
      status,
    }),
    ...(bookingDate && {
      checkInDate: toUtcDateOnly(bookingDate),
    }),
    ...(orderNumber && {
      orderNumber: {
        contains: orderNumber,
        mode: "insensitive",
      },
    }),
  };

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        room: {
          select: {
            id: true,
            name: true,
            basePrice: true,
            property: {
              select: {
                id: true,
                name: true,
                city: true,
                picture: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    }),
    prisma.booking.count({
      where,
    }),
  ]);

  return {
    bookings,
    pagination: buildPaginationMeta(page, limit, total),
  };
}

export async function getBookingByIdService(bookingId: string, userId: string, role: Role) {
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      ...(role === Role.USER ? { userId } : { room: { property: { tenantId: userId } } }),
    },
    include: {
      room: {
        include: {
          property: true,
        },
      },
      paymentProof: true,
      review: true,
    },
  });

  if (!booking) {
    throw new NotFoundError("Booking not found");
  }

  return booking;
}

export function cancelBookingService(bookingId: string, userId: string) {
  return prisma.$transaction(async (trx) => {
    const booking = await trx.booking.findFirst({
      where: {
        id: bookingId,
        userId,
      },
    });

    if (!booking) {
      throw new NotFoundError("Booking not found");
    }

    if (booking.status !== BookingStatus.WAITING_FOR_PAYMENT) {
      throw new ConflictError("Booking cannot be canceled");
    }

    const updated = await trx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: BookingStatus.WAITING_FOR_PAYMENT,
      },
      data: {
        status: BookingStatus.CANCELED,
      },
    });

    if (updated.count === 0) {
      throw new ConflictError("Booking cannot be canceled");
    }

    return await trx.booking.findUnique({ where: { id: bookingId } });
  });
}

export async function uploadPaymentProofService(
  bookingId: string,
  userId: string,
  fileBuffer: Buffer,
) {
  const existing = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      userId,
    },
    include: {
      paymentProof: true,
    },
  });

  if (!existing) {
    throw new NotFoundError("Booking not found");
  }

  if (existing.paymentProof) {
    throw new ConflictError("Payment proof has already been uploaded");
  }

  if (existing.status !== BookingStatus.WAITING_FOR_PAYMENT) {
    throw new ConflictError("Payment proof cannot be uploaded for this booking");
  }

  const now = new Date();
  if (now > existing.paymentDeadline) {
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELED },
    });
    throw new ConflictError("Payment deadline has passed. Booking has been canceled.");
  }

  const uploaded = await uploadImageToCloudinary(fileBuffer, {
    folder: "sewaa/payment-proofs",
  });

  try {
    return await prisma.$transaction(async (trx) => {
      const updated = await trx.booking.updateMany({
        where: {
          id: bookingId,
          userId,
          status: BookingStatus.WAITING_FOR_PAYMENT,
          paymentDeadline: { gte: new Date() },
        },
        data: {
          status: BookingStatus.WAITING_FOR_PAYMENT_CONFIRMATION,
        },
      });

      if (updated.count === 0) {
        throw new ConflictError("Payment proof cannot be uploaded for this booking");
      }

      await trx.paymentProof.create({
        data: {
          bookingId,
          fileUrl: uploaded.secure_url,
        },
      });

      return await trx.booking.findUnique({
        where: { id: bookingId },
        include: { paymentProof: true },
      });
    });
  } catch (err) {
    try {
      await deleteImageFromCloudinary(uploaded.public_id);
    } catch (cleanupErr) {
      logger.error("Failed to delete orphaned Cloudinary upload:", cleanupErr);
    }
    throw err;
  }
}
