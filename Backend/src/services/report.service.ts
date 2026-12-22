import { prisma } from "../configs/db.config";
import { NotFoundError } from "../errors";
import { BookingStatus } from "../generated/prisma/client";
import { addUtcDays, getStayDates, toUtcDateOnly } from "../utils/date.utils";
import type { AvailabilityReportQuery, SalesReportQuery } from "../validations/report.validation";

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getSalesReportService(tenantId: string, query: SalesReportQuery) {
  const { from, to, propertyId, sort } = query;
  const fromDate = toUtcDateOnly(from);
  const toDate = toUtcDateOnly(to);

  const bookings = await prisma.booking.findMany({
    where: {
      status: {
        in: [BookingStatus.PROCESSING, BookingStatus.COMPLETED],
      },
      checkInDate: {
        gte: fromDate,
        lte: toDate,
      },
      room: {
        property: {
          tenantId,
        },
        ...(propertyId && { propertyId }),
      },
    },
    select: {
      id: true,
      orderNumber: true,
      checkInDate: true,
      totalPrice: true,
      status: true,
      user: {
        select: {
          id: true,
          name: true,
        },
      },
      room: {
        select: {
          property: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy:
      sort === "totalRevenue"
        ? [{ totalPrice: "desc" }, { checkInDate: "asc" }]
        : [{ checkInDate: "asc" }, { createdAt: "desc" }],
  });

  let totalRevenue = 0;
  const propertyMap = new Map<
    string,
    { propertyId: string; propertyName: string; revenue: number; bookings: number }
  >();
  const userMap = new Map<
    string,
    { userId: string; userName: string; revenue: number; bookings: number }
  >();

  const transactions = bookings.map((booking) => {
    const property = booking.room.property;
    const user = booking.user;

    totalRevenue += booking.totalPrice;

    const existingProperty = propertyMap.get(property.id);
    if (existingProperty) {
      existingProperty.revenue += booking.totalPrice;
      existingProperty.bookings += 1;
    } else {
      propertyMap.set(property.id, {
        propertyId: property.id,
        propertyName: property.name,
        revenue: booking.totalPrice,
        bookings: 1,
      });
    }

    const existingUser = userMap.get(user.id);
    if (existingUser) {
      existingUser.revenue += booking.totalPrice;
      existingUser.bookings += 1;
    } else {
      userMap.set(user.id, {
        userId: user.id,
        userName: user.name,
        revenue: booking.totalPrice,
        bookings: 1,
      });
    }

    return {
      bookingId: booking.id,
      orderNumber: booking.orderNumber,
      userName: user.name,
      propertyName: property.name,
      checkInDate: formatIsoDate(booking.checkInDate),
      totalPrice: booking.totalPrice,
      status: booking.status,
    };
  });

  const byProperty = Array.from(propertyMap.values()).sort((a, b) => b.revenue - a.revenue);
  const byUser = Array.from(userMap.values()).sort((a, b) => b.revenue - a.revenue);

  return {
    totalRevenue,
    totalBookings: bookings.length,
    byProperty,
    byUser,
    transactions,
  };
}

export async function getAvailabilityReportService(
  tenantId: string,
  query: AvailabilityReportQuery,
  now = new Date(),
) {
  const { propertyId, roomId, month } = query;
  const [yearStr, monthStr] = month.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;

  const monthStart = new Date(Date.UTC(year, monthIndex, 1));
  const monthEnd = new Date(Date.UTC(year, monthIndex + 1, 1));
  const daysInMonth = Math.round((monthEnd.getTime() - monthStart.getTime()) / (24 * 60 * 60 * 1000));
  const monthDates = Array.from({ length: daysInMonth }, (_, i) => addUtcDays(monthStart, i));

  const rooms = await prisma.room.findMany({
    where: {
      property: {
        tenantId,
      },
      ...(propertyId && { propertyId }),
      ...(roomId && { id: roomId }),
    },
    select: {
      id: true,
      name: true,
      property: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [{ property: { name: "asc" } }, { name: "asc" }],
  });

  if (roomId && rooms.length === 0) {
    throw new NotFoundError("Room not found");
  }

  if (rooms.length === 0) {
    return [];
  }

  const roomIds = rooms.map((room) => room.id);

  const [blockedDates, activeBookings] = await Promise.all([
    prisma.roomBlockedDate.findMany({
      where: {
        roomId: { in: roomIds },
        date: {
          gte: monthStart,
          lt: monthEnd,
        },
      },
      select: {
        roomId: true,
        date: true,
      },
    }),
    prisma.booking.findMany({
      where: {
        roomId: { in: roomIds },
        checkInDate: {
          lt: monthEnd,
        },
        status: {
          not: BookingStatus.CANCELED,
        },
        OR: [
          {
            status: {
              not: BookingStatus.WAITING_FOR_PAYMENT,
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
        roomId: true,
        checkInDate: true,
        durationNights: true,
      },
    }),
  ]);

  const blockedByRoom = new Map<string, Set<string>>();
  for (const blocked of blockedDates) {
    let set = blockedByRoom.get(blocked.roomId);
    if (!set) {
      set = new Set<string>();
      blockedByRoom.set(blocked.roomId, set);
    }
    set.add(formatIsoDate(blocked.date));
  }

  const bookedByRoom = new Map<string, Set<string>>();
  for (const booking of activeBookings) {
    let set = bookedByRoom.get(booking.roomId);
    if (!set) {
      set = new Set<string>();
      bookedByRoom.set(booking.roomId, set);
    }
    for (const date of getStayDates(booking.checkInDate, booking.durationNights)) {
      if (date >= monthStart && date < monthEnd) {
        set.add(formatIsoDate(date));
      }
    }
  }

  return rooms.map((room) => {
    const blockedSet = blockedByRoom.get(room.id);
    const bookedSet = bookedByRoom.get(room.id);

    const days = monthDates.map((date) => {
      const iso = formatIsoDate(date);
      let status: "available" | "booked" | "blocked" = "available";
      if (blockedSet?.has(iso)) {
        status = "blocked";
      } else if (bookedSet?.has(iso)) {
        status = "booked";
      }
      return { date: iso, status };
    });

    return {
      roomId: room.id,
      roomName: room.name,
      propertyId: room.property.id,
      propertyName: room.property.name,
      days,
    };
  });
}
