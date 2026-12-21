import { prisma } from "../configs/db.config";
import { ConflictError, NotFoundError } from "../errors";
import { BookingStatus, Prisma } from "../generated/prisma/client";
import { logger } from "../libs/logger";
import { sendBookingConfirmedEmail } from "../libs/mailer";
import { addUtcDays } from "../utils/date.utils";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.utils";
import type { GetTenantBookings } from "../validations/tenant.validation";

export async function getTenantBookingsService(userId: string, data: GetTenantBookings) {
  const { page, limit, status, propertyId, orderNumber } = data;
  const { skip, take } = getPaginationParams(page, limit);

  const where: Prisma.BookingWhereInput = {
    ...(status && { status }),
    ...(orderNumber && {
      orderNumber: {
        contains: orderNumber,
        mode: "insensitive",
      },
    }),
    room: {
      property: {
        tenantId: userId,
      },
      ...(propertyId && { propertyId }),
    },
  };

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            basePrice: true,
            description: true,
            capacity: true,
            property: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        paymentProof: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    bookings,
    pagination: buildPaginationMeta(page, limit, total),
  };
}

export async function confirmPaymentBookingService(bookingId: string, tenantId: string) {
  const confirmed = await prisma.$transaction(async (trx) => {
    const existing = await trx.booking.findFirst({
      where: {
        id: bookingId,
        room: {
          property: {
            tenantId,
          },
        },
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        checkInDate: true,
        durationNights: true,
        totalPrice: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            name: true,
            description: true,
            capacity: true,
            property: {
              select: {
                name: true,
                city: true,
              },
            },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundError("Booking not found");
    }

    if (existing.status !== BookingStatus.WAITING_FOR_PAYMENT_CONFIRMATION) {
      throw new ConflictError("Booking cannot be confirmed");
    }

    const updated = await trx.booking.updateMany({
      where: {
        id: bookingId,
        status: BookingStatus.WAITING_FOR_PAYMENT_CONFIRMATION,
        room: {
          property: {
            tenantId,
          },
        },
      },
      data: {
        status: BookingStatus.PROCESSING,
      },
    });

    if (updated.count === 0) {
      throw new ConflictError("Booking cannot be confirmed");
    }

    return existing;
  });

  const checkOutDate = addUtcDays(confirmed.checkInDate, confirmed.durationNights);

  try {
    await sendBookingConfirmedEmail({
      to: confirmed.user.email,
      guestName: confirmed.user.name,
      orderNumber: confirmed.orderNumber,
      checkInDate: confirmed.checkInDate,
      checkOutDate,
      durationNights: confirmed.durationNights,
      totalPrice: confirmed.totalPrice,
      propertyName: confirmed.room.property.name,
      propertyCity: confirmed.room.property.city,
      roomName: confirmed.room.name,
      roomDescription: confirmed.room.description,
      roomCapacity: confirmed.room.capacity,
    });
  } catch (err) {
    logger.error(
      `Booking ${confirmed.orderNumber} confirmed, but failed to send confirmation email to ${confirmed.user.email}`,
      err,
    );
  }

  return confirmed;
}
