import { beforeEach, describe, expect, mock, test } from "bun:test";

const mockPrisma = {
  booking: {
    findMany: mock(),
    updateMany: mock(),
  },
};

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));

const { completeFinishedBookings } = await import("../src/jobs/complete-bookings.job.ts");

describe("completeFinishedBookings", () => {
  beforeEach(() => {
    mockPrisma.booking.findMany.mockReset();
    mockPrisma.booking.updateMany.mockReset();
  });

  test("returns 0 when no bookings are past check-out date", async () => {
    // 2026-12-21 10:00 WIB (03:00 UTC)
    const now = new Date("2026-12-21T03:00:00.000Z");
    mockPrisma.booking.findMany.mockResolvedValue([
      // Checks out 2026-12-22 (still staying)
      { id: "b-ongoing", checkInDate: new Date("2026-12-20T00:00:00.000Z"), durationNights: 2 },
    ]);

    const count = await completeFinishedBookings(now);

    expect(count).toBe(0);
    expect(mockPrisma.booking.updateMany).not.toHaveBeenCalled();
  });

  test("completes only PROCESSING bookings on or past check-out date (WIB)", async () => {
    // 2026-12-21 10:00 WIB (03:00 UTC) -> today WIB is 2026-12-21
    const now = new Date("2026-12-21T03:00:00.000Z");
    mockPrisma.booking.findMany.mockResolvedValue([
      // Checks out 2026-12-20 (past)
      { id: "b-past", checkInDate: new Date("2026-12-18T00:00:00.000Z"), durationNights: 2 },
      // Checks out 2026-12-21 (today = check-out day)
      { id: "b-today", checkInDate: new Date("2026-12-19T00:00:00.000Z"), durationNights: 2 },
      // Checks out 2026-12-22 (not yet)
      { id: "b-future", checkInDate: new Date("2026-12-20T00:00:00.000Z"), durationNights: 2 },
    ]);
    mockPrisma.booking.updateMany.mockResolvedValue({ count: 2 });

    const count = await completeFinishedBookings(now);

    expect(count).toBe(2);
    expect(mockPrisma.booking.updateMany).toHaveBeenCalledWith({
      where: {
        id: { in: ["b-past", "b-today"] },
        status: "PROCESSING",
      },
      data: {
        status: "COMPLETED",
      },
    });
  });

  test("uses WIB date boundary (18:00 UTC = next day 01:00 WIB)", async () => {
    // 2026-12-20 18:00 UTC -> 2026-12-21 01:00 WIB
    const now = new Date("2026-12-20T18:00:00.000Z");
    mockPrisma.booking.findMany.mockResolvedValue([
      { id: "b-wib", checkInDate: new Date("2026-12-19T00:00:00.000Z"), durationNights: 2 },
    ]);
    mockPrisma.booking.updateMany.mockResolvedValue({ count: 1 });

    const count = await completeFinishedBookings(now);

    expect(mockPrisma.booking.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: "PROCESSING",
          checkInDate: { lt: new Date("2026-12-21T00:00:00.000Z") },
        },
      }),
    );
    expect(count).toBe(1);
  });
});
