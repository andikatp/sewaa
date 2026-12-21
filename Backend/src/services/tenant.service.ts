import { prisma } from "../configs/db.config";
import { Prisma } from "../generated/prisma/client";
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
