import { beforeEach, describe, expect, mock, test } from "bun:test";
import { ConflictError, NotFoundError } from "../src/errors/index.ts";

const mockTrx = {
  booking: {
    findFirst: mock(),
    updateMany: mock(),
  },
  paymentProof: {
    deleteMany: mock(),
  },
};

const mockPrisma = {
  $transaction: mock(async (fn: (trx: typeof mockTrx) => Promise<unknown>) => fn(mockTrx)),
  booking: {
    findMany: mock(),
    count: mock(),
  },
};

const mockSendBookingConfirmedEmail = mock();
const mockSendPaymentRejectedEmail = mock();
const mockSendBookingCanceledEmail = mock();

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));
mock.module("../src/libs/mailer", () => ({
  sendBookingConfirmedEmail: mockSendBookingConfirmedEmail,
  sendPaymentRejectedEmail: mockSendPaymentRejectedEmail,
  sendBookingCanceledEmail: mockSendBookingCanceledEmail,
  sendCheckInReminderEmail: mock(),
}));

const {
  getTenantBookingsService,
  confirmPaymentBookingService,
  rejectPaymentBookingService,
  cancelTenantBookingService,
} = await import("../src/services/tenant.service.ts");

function resetAllMocks() {
  for (const group of [mockTrx, mockPrisma]) {
    for (const value of Object.values(group)) {
      if (typeof value === "function" && "mockReset" in value) {
        value.mockReset();
      } else if (value && typeof value === "object") {
        for (const fn of Object.values(value)) {
          if (typeof fn === "function" && "mockReset" in fn && typeof fn.mockReset === "function") {
            fn.mockReset();
          }
        }
      }
    }
  }
  mockPrisma.$transaction.mockImplementation(async (fn: (trx: typeof mockTrx) => Promise<unknown>) =>
    fn(mockTrx),
  );
  mockSendBookingConfirmedEmail.mockReset();
  mockSendPaymentRejectedEmail.mockReset();
  mockSendBookingCanceledEmail.mockReset();
}

const baseConfirmBooking = {
  id: "b-1",
  orderNumber: "SW-2026-0001",
  status: "WAITING_FOR_PAYMENT_CONFIRMATION",
  checkInDate: new Date("2099-01-10T00:00:00.000Z"),
  durationNights: 3,
  totalPrice: 300_000,
  user: { name: "Budi", email: "budi@example.com" },
  room: {
    name: "Deluxe Room",
    description: "Spacious room",
    capacity: 2,
    property: { name: "Villa Indah", city: "Bali" },
  },
};

const baseRejectBooking = {
  id: "b-1",
  orderNumber: "SW-2026-0001",
  status: "WAITING_FOR_PAYMENT_CONFIRMATION",
  paymentDeadline: new Date("2099-01-10T10:00:00.000Z"),
  user: { name: "Budi", email: "budi@example.com" },
  room: {
    name: "Deluxe Room",
    property: { name: "Villa Indah" },
  },
};

const baseCancelBooking = {
  id: "b-1",
  orderNumber: "SW-2026-0001",
  status: "WAITING_FOR_PAYMENT",
  paymentProof: null,
  user: { name: "Budi", email: "budi@example.com" },
  room: {
    name: "Deluxe Room",
    property: { name: "Villa Indah" },
  },
};

describe("getTenantBookingsService", () => {
  beforeEach(resetAllMocks);

  test("scopes bookings to tenant and builds pagination metadata", async () => {
    mockPrisma.booking.findMany.mockResolvedValue([{ id: "b-1" }]);
    mockPrisma.booking.count.mockResolvedValue(25);

    const result = await getTenantBookingsService("tenant-1", {
      page: 2,
      limit: 10,
      status: "PROCESSING",
      propertyId: "prop-1",
      orderNumber: "SW-2026",
    });

    expect(mockPrisma.booking.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: "PROCESSING",
          orderNumber: { contains: "SW-2026", mode: "insensitive" },
          room: {
            property: { tenantId: "tenant-1" },
            propertyId: "prop-1",
          },
        },
        orderBy: { createdAt: "desc" },
        skip: 10,
        take: 10,
      }),
    );
    expect(result.bookings).toHaveLength(1);
    expect(result.pagination).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  test("returns empty list with zero totalPages when no bookings match", async () => {
    mockPrisma.booking.findMany.mockResolvedValue([]);
    mockPrisma.booking.count.mockResolvedValue(0);

    const result = await getTenantBookingsService("tenant-1", { page: 1, limit: 10 });

    expect(result.bookings).toEqual([]);
    expect(result.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });
  });
});

describe("confirmPaymentBookingService", () => {
  beforeEach(resetAllMocks);

  test("throws NotFoundError when booking does not exist for tenant", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(null);

    await expect(confirmPaymentBookingService("b-1", "tenant-1")).rejects.toThrow(NotFoundError);
    expect(mockSendBookingConfirmedEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError when status is not WAITING_FOR_PAYMENT_CONFIRMATION", async () => {
    mockTrx.booking.findFirst.mockResolvedValue({
      ...baseConfirmBooking,
      status: "WAITING_FOR_PAYMENT",
    });

    await expect(confirmPaymentBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockTrx.booking.updateMany).not.toHaveBeenCalled();
    expect(mockSendBookingConfirmedEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError on concurrent update conflict without sending email", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseConfirmBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 0 });

    await expect(confirmPaymentBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockSendBookingConfirmedEmail).not.toHaveBeenCalled();
  });

  test("confirms booking and dispatches confirmation email with computed checkOutDate", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseConfirmBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockSendBookingConfirmedEmail.mockResolvedValue(undefined);

    await confirmPaymentBookingService("b-1", "tenant-1");

    expect(mockTrx.booking.updateMany).toHaveBeenCalledWith({
      where: {
        id: "b-1",
        status: "WAITING_FOR_PAYMENT_CONFIRMATION",
        room: { property: { tenantId: "tenant-1" } },
      },
      data: { status: "PROCESSING" },
    });
    expect(mockSendBookingConfirmedEmail).toHaveBeenCalledWith({
      to: "budi@example.com",
      guestName: "Budi",
      orderNumber: "SW-2026-0001",
      checkInDate: new Date("2099-01-10T00:00:00.000Z"),
      checkOutDate: new Date("2099-01-13T00:00:00.000Z"),
      durationNights: 3,
      totalPrice: 300_000,
      propertyName: "Villa Indah",
      propertyCity: "Bali",
      roomName: "Deluxe Room",
      roomDescription: "Spacious room",
      roomCapacity: 2,
    });
  });

  test("does not throw if confirmation email delivery fails", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseConfirmBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockSendBookingConfirmedEmail.mockRejectedValue(new Error("Resend down"));

    const result = await confirmPaymentBookingService("b-1", "tenant-1");
    expect(result.id).toBe("b-1");
    expect(result.status).toBe("PROCESSING");
  });
});

describe("rejectPaymentBookingService", () => {
  beforeEach(resetAllMocks);

  test("throws NotFoundError when booking does not exist for tenant", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(null);

    await expect(rejectPaymentBookingService("b-1", "tenant-1")).rejects.toThrow(NotFoundError);
    expect(mockSendPaymentRejectedEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError when status is not WAITING_FOR_PAYMENT_CONFIRMATION", async () => {
    mockTrx.booking.findFirst.mockResolvedValue({
      ...baseRejectBooking,
      status: "PROCESSING",
    });

    await expect(rejectPaymentBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockTrx.paymentProof.deleteMany).not.toHaveBeenCalled();
    expect(mockSendPaymentRejectedEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError on concurrent update conflict without deleting proof", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseRejectBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 0 });

    await expect(rejectPaymentBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockTrx.paymentProof.deleteMany).not.toHaveBeenCalled();
    expect(mockSendPaymentRejectedEmail).not.toHaveBeenCalled();
  });

  test("reverts status, deletes payment proof, and sends rejection email", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseRejectBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockTrx.paymentProof.deleteMany.mockResolvedValue({ count: 1 });
    mockSendPaymentRejectedEmail.mockResolvedValue(undefined);

    const result = await rejectPaymentBookingService("b-1", "tenant-1");

    expect(mockTrx.paymentProof.deleteMany).toHaveBeenCalledWith({
      where: { bookingId: "b-1" },
    });
    expect(mockSendPaymentRejectedEmail).toHaveBeenCalledWith({
      to: "budi@example.com",
      guestName: "Budi",
      orderNumber: "SW-2026-0001",
      propertyName: "Villa Indah",
      roomName: "Deluxe Room",
      paymentDeadline: baseRejectBooking.paymentDeadline,
    });
    expect(result.status).toBe("WAITING_FOR_PAYMENT");
    expect(result.paymentProof).toBeNull();
  });

  test("does not throw if rejection email delivery fails", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseRejectBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockTrx.paymentProof.deleteMany.mockResolvedValue({ count: 1 });
    mockSendPaymentRejectedEmail.mockRejectedValue(new Error("Resend down"));

    const result = await rejectPaymentBookingService("b-1", "tenant-1");
    expect(result.status).toBe("WAITING_FOR_PAYMENT");
  });
});

describe("cancelTenantBookingService", () => {
  beforeEach(resetAllMocks);

  test("throws NotFoundError when booking does not exist for tenant", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(null);

    await expect(cancelTenantBookingService("b-1", "tenant-1")).rejects.toThrow(NotFoundError);
    expect(mockSendBookingCanceledEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError when payment proof has already been uploaded", async () => {
    mockTrx.booking.findFirst.mockResolvedValue({
      ...baseCancelBooking,
      paymentProof: { id: "proof-1" },
    });

    await expect(cancelTenantBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockTrx.booking.updateMany).not.toHaveBeenCalled();
    expect(mockSendBookingCanceledEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError when status is not WAITING_FOR_PAYMENT", async () => {
    mockTrx.booking.findFirst.mockResolvedValue({
      ...baseCancelBooking,
      status: "PROCESSING",
    });

    await expect(cancelTenantBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockTrx.booking.updateMany).not.toHaveBeenCalled();
    expect(mockSendBookingCanceledEmail).not.toHaveBeenCalled();
  });

  test("throws ConflictError on concurrent update conflict without sending email", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseCancelBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 0 });

    await expect(cancelTenantBookingService("b-1", "tenant-1")).rejects.toThrow(ConflictError);
    expect(mockSendBookingCanceledEmail).not.toHaveBeenCalled();
  });

  test("cancels booking and sends cancellation email", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseCancelBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockSendBookingCanceledEmail.mockResolvedValue(undefined);

    const result = await cancelTenantBookingService("b-1", "tenant-1");

    expect(mockTrx.booking.updateMany).toHaveBeenCalledWith({
      where: {
        id: "b-1",
        status: "WAITING_FOR_PAYMENT",
        paymentProof: { is: null },
        room: { property: { tenantId: "tenant-1" } },
      },
      data: { status: "CANCELED" },
    });
    expect(mockSendBookingCanceledEmail).toHaveBeenCalledWith({
      to: "budi@example.com",
      guestName: "Budi",
      orderNumber: "SW-2026-0001",
      propertyName: "Villa Indah",
      roomName: "Deluxe Room",
    });
    expect(result).toEqual({
      ...baseCancelBooking,
      status: "CANCELED",
    });
  });

  test("does not throw if cancellation email delivery fails", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(baseCancelBooking);
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockSendBookingCanceledEmail.mockRejectedValue(new Error("Resend down"));

    const result = await cancelTenantBookingService("b-1", "tenant-1");
    expect(result.status).toBe("CANCELED");
  });
});
