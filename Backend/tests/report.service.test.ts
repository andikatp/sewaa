import { beforeEach, describe, expect, mock, test } from "bun:test";
import { NotFoundError } from "../src/errors/index.ts";

const mockPrisma = {
  booking: {
    findMany: mock(),
  },
  room: {
    findMany: mock(),
  },
  roomBlockedDate: {
    findMany: mock(),
  },
};

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));

const { getSalesReportService, getAvailabilityReportService } =
  await import("../src/services/report.service.ts");

describe("getSalesReportService", () => {
  beforeEach(() => {
    mockPrisma.booking.findMany.mockReset();
  });

  test("aggregates revenue, bookings, breakdowns, and transactions", async () => {
    mockPrisma.booking.findMany.mockResolvedValue([
      {
        id: "b-1",
        orderNumber: "SW-1",
        checkInDate: new Date("2027-01-10T00:00:00.000Z"),
        totalPrice: 1_500_000,
        status: "COMPLETED",
        user: { id: "u-1", name: "Budi" },
        room: { property: { id: "p-1", name: "Villa A" } },
      },
      {
        id: "b-2",
        orderNumber: "SW-2",
        checkInDate: new Date("2027-01-15T00:00:00.000Z"),
        totalPrice: 2_000_000,
        status: "PROCESSING",
        user: { id: "u-2", name: "Sari" },
        room: { property: { id: "p-2", name: "Villa B" } },
      },
      {
        id: "b-3",
        orderNumber: "SW-3",
        checkInDate: new Date("2027-01-20T00:00:00.000Z"),
        totalPrice: 1_000_000,
        status: "COMPLETED",
        user: { id: "u-1", name: "Budi" },
        room: { property: { id: "p-1", name: "Villa A" } },
      },
    ]);

    const result = await getSalesReportService("tenant-1", {
      from: new Date("2027-01-01"),
      to: new Date("2027-01-31"),
      sort: "date",
    });

    expect(result.totalRevenue).toBe(4_500_000);
    expect(result.totalBookings).toBe(3);
    expect(result.byProperty).toEqual([
      { propertyId: "p-1", propertyName: "Villa A", revenue: 2_500_000, bookings: 2 },
      { propertyId: "p-2", propertyName: "Villa B", revenue: 2_000_000, bookings: 1 },
    ]);
    expect(result.byUser).toEqual([
      { userId: "u-1", userName: "Budi", revenue: 2_500_000, bookings: 2 },
      { userId: "u-2", userName: "Sari", revenue: 2_000_000, bookings: 1 },
    ]);
    expect(result.transactions[0]).toEqual({
      bookingId: "b-1",
      orderNumber: "SW-1",
      userName: "Budi",
      propertyName: "Villa A",
      checkInDate: "2027-01-10",
      totalPrice: 1_500_000,
      status: "COMPLETED",
    });
  });

  test("sorts transactions by totalPrice desc when sort=totalRevenue", async () => {
    mockPrisma.booking.findMany.mockResolvedValue([]);

    await getSalesReportService("tenant-1", {
      from: new Date("2027-01-01"),
      to: new Date("2027-01-31"),
      propertyId: "p-1",
      sort: "totalRevenue",
    });

    expect(mockPrisma.booking.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ totalPrice: "desc" }, { checkInDate: "asc" }],
      }),
    );
  });
});

describe("getAvailabilityReportService", () => {
  beforeEach(() => {
    mockPrisma.room.findMany.mockReset();
    mockPrisma.roomBlockedDate.findMany.mockReset();
    mockPrisma.booking.findMany.mockReset();
  });

  test("throws NotFoundError when requested roomId is not owned by tenant", async () => {
    mockPrisma.room.findMany.mockResolvedValue([]);

    await expect(
      getAvailabilityReportService("tenant-1", {
        roomId: "missing-room",
        month: "2027-01",
      }),
    ).rejects.toThrow(NotFoundError);
  });

  test("returns daily status per room with blocked > booked > available priority", async () => {
    mockPrisma.room.findMany.mockResolvedValue([
      { id: "r-1", name: "Deluxe", property: { id: "p-1", name: "Villa A" } },
    ]);
    mockPrisma.roomBlockedDate.findMany.mockResolvedValue([
      { roomId: "r-1", date: new Date("2027-01-05T00:00:00.000Z") },
    ]);
    mockPrisma.booking.findMany.mockResolvedValue([
      {
        roomId: "r-1",
        checkInDate: new Date("2027-01-04T00:00:00.000Z"),
        durationNights: 3, // Jan 4, 5, 6 (Jan 5 is blocked so should report blocked)
      },
    ]);

    const result = await getAvailabilityReportService("tenant-1", { month: "2027-01" });

    expect(result).toHaveLength(1);
    expect(result[0]!.days).toHaveLength(31);
    expect(result[0]!.days.find((d) => d.date === "2027-01-03")?.status).toBe("available");
    expect(result[0]!.days.find((d) => d.date === "2027-01-04")?.status).toBe("booked");
    expect(result[0]!.days.find((d) => d.date === "2027-01-05")?.status).toBe("blocked");
    expect(result[0]!.days.find((d) => d.date === "2027-01-06")?.status).toBe("booked");
    expect(result[0]!.days.find((d) => d.date === "2027-01-07")?.status).toBe("available");
  });

  test("handles bookings crossing into the month from previous month", async () => {
    mockPrisma.room.findMany.mockResolvedValue([
      { id: "r-1", name: "Deluxe", property: { id: "p-1", name: "Villa A" } },
    ]);
    mockPrisma.roomBlockedDate.findMany.mockResolvedValue([]);
    mockPrisma.booking.findMany.mockResolvedValue([
      {
        roomId: "r-1",
        checkInDate: new Date("2026-12-30T00:00:00.000Z"),
        durationNights: 4, // Dec 30, Dec 31, Jan 1, Jan 2
      },
    ]);

    const result = await getAvailabilityReportService("tenant-1", { month: "2027-01" });

    expect(result[0]!.days.find((d) => d.date === "2027-01-01")?.status).toBe("booked");
    expect(result[0]!.days.find((d) => d.date === "2027-01-02")?.status).toBe("booked");
    expect(result[0]!.days.find((d) => d.date === "2027-01-03")?.status).toBe("available");
  });
});
