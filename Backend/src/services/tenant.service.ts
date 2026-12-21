import { prisma } from "../configs/db.config";
import { ConflictError, NotFoundError } from "../errors";
import { BookingStatus, Prisma } from "../generated/prisma/client";
import { logger } from "../libs/logger";
import {
  sendBookingCanceledEmail,
  sendBookingConfirmedEmail,
  sendPaymentRejectedEmail,
} from "../libs/mailer";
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

  return {
    ...confirmed,
    status: BookingStatus.PROCESSING,
  };
}

export async function rejectPaymentBookingService(bookingId: string, tenantId: string) {
  const rejected = await prisma.$transaction(async (trx) => {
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
        paymentDeadline: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            name: true,
            property: {
              select: {
                name: true,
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
      throw new ConflictError("Payment proof cannot be rejected for this booking");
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
        status: BookingStatus.WAITING_FOR_PAYMENT,
      },
    });

    if (updated.count === 0) {
      throw new ConflictError("Payment proof cannot be rejected for this booking");
    }

    await trx.paymentProof.deleteMany({
      where: { bookingId },
    });

    return existing;
  });

  try {
    await sendPaymentRejectedEmail({
      to: rejected.user.email,
      guestName: rejected.user.name,
      orderNumber: rejected.orderNumber,
      propertyName: rejected.room.property.name,
      roomName: rejected.room.name,
      paymentDeadline: rejected.paymentDeadline,
    });
  } catch (err) {
    logger.error(
      `Payment proof for ${rejected.orderNumber} rejected, but failed to send rejection email to ${rejected.user.email}`,
      err,
    );
  }

  return {
    ...rejected,
    status: BookingStatus.WAITING_FOR_PAYMENT,
    paymentProof: null,
  };
}

export async function cancelTenantBookingService(bookingId: string, tenantId: string) {
  const canceled = await prisma.$transaction(async (trx) => {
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
        paymentProof: {
          select: {
            id: true,
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        room: {
          select: {
            name: true,
            property: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundError("Booking not found");
    }

    if (existing.paymentProof) {
      throw new ConflictError("Booking cannot be canceled after payment proof is uploaded");
    }

    if (existing.status !== BookingStatus.WAITING_FOR_PAYMENT) {
      throw new ConflictError("Booking cannot be canceled");
    }

    const updated = await trx.booking.updateMany({
      where: {
        id: bookingId,
        status: BookingStatus.WAITING_FOR_PAYMENT,
        paymentProof: { is: null },
        room: {
          property: {
            tenantId,
          },
        },
      },
      data: {
        status: BookingStatus.CANCELED,
      },
    });

    if (updated.count === 0) {
      throw new ConflictError("Booking cannot be canceled");
    }

    return existing;
  });

  try {
    await sendBookingCanceledEmail({
      to: canceled.user.email,
      guestName: canceled.user.name,
      orderNumber: canceled.orderNumber,
      propertyName: canceled.room.property.name,
      roomName: canceled.room.name,
    });
  } catch (err) {
    logger.error(
      `Booking ${canceled.orderNumber} canceled, but failed to send cancellation email to ${canceled.user.email}`,
      err,
    );
  }

  return {
    ...canceled,
    status: BookingStatus.CANCELED,
  };
}
