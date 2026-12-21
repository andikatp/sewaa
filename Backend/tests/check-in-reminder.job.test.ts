import { beforeEach, describe, expect, mock, test } from "bun:test";

const mockPrisma = {
  booking: {
    findMany: mock(),
    update: mock(),
  },
};

const mockSendCheckInReminderEmail = mock();

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));
mock.module("../src/libs/mailer", () => ({
  sendBookingConfirmedEmail: mock(),
  sendPaymentRejectedEmail: mock(),
  sendBookingCanceledEmail: mock(),
  sendCheckInReminderEmail: mockSendCheckInReminderEmail,
}));

const { sendCheckInReminders } = await import("../src/jobs/check-in-reminder.job.ts");

const baseBooking = {
  id: "b-1",
  orderNumber: "SW-2026-0001",
  checkInDate: new Date("2026-12-22T00:00:00.000Z"),
  durationNights: 2,
  user: { name: "Budi", email: "budi@example.com" },
  room: {
    name: "Deluxe Room",
    capacity: 2,
    property: { name: "Villa Indah", city: "Bali" },
  },
};

describe("sendCheckInReminders", () => {
  beforeEach(() => {
    mockPrisma.booking.findMany.mockReset();
    mockPrisma.booking.update.mockReset();
    mockSendCheckInReminderEmail.mockReset();
  });

  test("queries PROCESSING bookings checking in tomorrow (WIB) without reminder sent", async () => {
    // 2026-12-21 10:00 WIB (03:00 UTC) -> tomorrow WIB is 2026-12-22
    const now = new Date("2026-12-21T03:00:00.000Z");
    mockPrisma.booking.findMany.mockResolvedValue([]);

    const count = await sendCheckInReminders(now);

    expect(count).toBe(0);
    expect(mockPrisma.booking.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: "PROCESSING",
          checkInDate: new Date("2026-12-22T00:00:00.000Z"),
          checkInReminderSentAt: null,
        },
      }),
    );
    expect(mockSendCheckInReminderEmail).not.toHaveBeenCalled();
  });

  test("sends reminder email and marks checkInReminderSentAt", async () => {
    const now = new Date("2026-12-21T03:00:00.000Z");
    mockPrisma.booking.findMany.mockResolvedValue([baseBooking]);
    mockSendCheckInReminderEmail.mockResolvedValue(undefined);
    mockPrisma.booking.update.mockResolvedValue({ ...baseBooking, checkInReminderSentAt: now });

    const count = await sendCheckInReminders(now);

    expect(count).toBe(1);
    expect(mockSendCheckInReminderEmail).toHaveBeenCalledWith({
      to: "budi@example.com",
      guestName: "Budi",
      orderNumber: "SW-2026-0001",
      checkInDate: new Date("2026-12-22T00:00:00.000Z"),
      checkOutDate: new Date("2026-12-24T00:00:00.000Z"),
      durationNights: 2,
      propertyName: "Villa Indah",
      propertyCity: "Bali",
      roomName: "Deluxe Room",
      roomCapacity: 2,
    });
    expect(mockPrisma.booking.update).toHaveBeenCalledWith({
      where: { id: "b-1" },
      data: { checkInReminderSentAt: now },
    });
  });

  test("does not mark sent and continues if one email fails", async () => {
    const now = new Date("2026-12-21T03:00:00.000Z");
    mockPrisma.booking.findMany.mockResolvedValue([
      baseBooking,
      { ...baseBooking, id: "b-2", orderNumber: "SW-2026-0002" },
    ]);
    mockSendCheckInReminderEmail
      .mockRejectedValueOnce(new Error("Resend down"))
      .mockResolvedValueOnce(undefined);
    mockPrisma.booking.update.mockResolvedValue({});

    const count = await sendCheckInReminders(now);

    expect(count).toBe(1);
    expect(mockPrisma.booking.update).toHaveBeenCalledTimes(1);
    expect(mockPrisma.booking.update).toHaveBeenCalledWith({
      where: { id: "b-2" },
      data: { checkInReminderSentAt: now },
    });
  });
});
