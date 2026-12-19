import { beforeEach, describe, expect, mock, test } from "bun:test";
import { ConflictError, NotFoundError, ValidationError } from "../src/errors/index.ts";

const mockTrx = {
  room: { findUnique: mock() },
  roomBlockedDate: { findFirst: mock() },
  booking: {
    findMany: mock(),
    findFirst: mock(),
    findUnique: mock(),
    create: mock(),
    update: mock(),
    updateMany: mock(),
  },
  peakSeasonRate: { findMany: mock() },
  paymentProof: { create: mock() },
};

const mockPrisma = {
  $transaction: mock(async (fn: (trx: typeof mockTrx) => Promise<unknown>) => fn(mockTrx)),
  booking: {
    findFirst: mock(),
    findMany: mock(),
    count: mock(),
    update: mock(),
  },
};

const mockUploadImage = mock();
const mockDeleteImage = mock();

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));
mock.module("../src/utils/cloudinary", () => ({
  uploadImageToCloudinary: mockUploadImage,
  deleteImageFromCloudinary: mockDeleteImage,
}));

const { bookingService, cancelBookingService, uploadPaymentProofService } =
  await import("../src/services/booking.service.ts");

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
  mockUploadImage.mockReset();
  mockDeleteImage.mockReset();
}

describe("bookingService", () => {
  beforeEach(resetAllMocks);

  test("rejects check-in date in the past", async () => {
    await expect(
      bookingService("user-1", {
        roomId: "room-1",
        checkInDate: new Date("2020-01-01T00:00:00.000Z"),
        durationNights: 2,
      }),
    ).rejects.toThrow(ValidationError);
  });

  test("throws NotFoundError when room does not exist", async () => {
    mockTrx.room.findUnique.mockResolvedValue(null);

    await expect(
      bookingService("user-1", {
        roomId: "missing-room",
        checkInDate: new Date("2099-01-10T00:00:00.000Z"),
        durationNights: 2,
      }),
    ).rejects.toThrow(NotFoundError);
  });

  test("throws ConflictError when room is blocked during stay", async () => {
    mockTrx.room.findUnique.mockResolvedValue({ id: "room-1", basePrice: 100_000 });
    mockTrx.roomBlockedDate.findFirst.mockResolvedValue({ id: "block-1" });

    await expect(
      bookingService("user-1", {
        roomId: "room-1",
        checkInDate: new Date("2099-01-10T00:00:00.000Z"),
        durationNights: 2,
      }),
    ).rejects.toThrow(ConflictError);
  });

  test("throws ConflictError when an active booking overlaps", async () => {
    mockTrx.room.findUnique.mockResolvedValue({ id: "room-1", basePrice: 100_000 });
    mockTrx.roomBlockedDate.findFirst.mockResolvedValue(null);
    mockTrx.booking.findMany.mockResolvedValue([
      { checkInDate: new Date("2099-01-11T00:00:00.000Z"), durationNights: 2 },
    ]);

    await expect(
      bookingService("user-1", {
        roomId: "room-1",
        checkInDate: new Date("2099-01-10T00:00:00.000Z"),
        durationNights: 3,
      }),
    ).rejects.toThrow(ConflictError);
  });

  test("allows back-to-back booking and calculates peak season pricing", async () => {
    mockTrx.room.findUnique.mockResolvedValue({ id: "room-1", basePrice: 100_000 });
    mockTrx.roomBlockedDate.findFirst.mockResolvedValue(null);
    // Existing booking checks out exactly on 2099-01-10 (new check-in)
    mockTrx.booking.findMany.mockResolvedValue([
      { checkInDate: new Date("2099-01-08T00:00:00.000Z"), durationNights: 2 },
    ]);
    mockTrx.peakSeasonRate.findMany.mockResolvedValue([
      {
        startDate: new Date("2099-01-11T00:00:00.000Z"),
        endDate: new Date("2099-01-11T00:00:00.000Z"),
        adjustmentType: "PERCENTAGE",
        adjustmentValue: 20,
      },
      {
        startDate: new Date("2099-01-12T00:00:00.000Z"),
        endDate: new Date("2099-01-12T00:00:00.000Z"),
        adjustmentType: "NOMINAL",
        adjustmentValue: 50_000,
      },
    ]);
    mockTrx.booking.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => data);

    const created = (await bookingService("user-1", {
      roomId: "room-1",
      checkInDate: new Date("2099-01-10T00:00:00.000Z"),
      durationNights: 3,
    })) as { totalPrice: number };

    // Night 1: 100_000 + Night 2: 120_000 (+20%) + Night 3: 150_000 (+50_000)
    expect(created.totalPrice).toBe(370_000);
  });
});

describe("cancelBookingService", () => {
  beforeEach(resetAllMocks);

  test("throws NotFoundError when booking does not exist", async () => {
    mockTrx.booking.findFirst.mockResolvedValue(null);
    await expect(cancelBookingService("b-1", "user-1")).rejects.toThrow(NotFoundError);
  });

  test("throws ConflictError when booking is not WAITING_FOR_PAYMENT", async () => {
    mockTrx.booking.findFirst.mockResolvedValue({ id: "b-1", status: "PROCESSING" });
    await expect(cancelBookingService("b-1", "user-1")).rejects.toThrow(ConflictError);
  });

  test("cancels booking when status is WAITING_FOR_PAYMENT", async () => {
    mockTrx.booking.findFirst.mockResolvedValue({ id: "b-1", status: "WAITING_FOR_PAYMENT" });
    mockTrx.booking.updateMany.mockResolvedValue({ count: 1 });
    mockTrx.booking.findUnique.mockResolvedValue({ id: "b-1", status: "CANCELED" });

    const result = await cancelBookingService("b-1", "user-1");
    expect(result?.status).toBe("CANCELED");
  });
});

describe("uploadPaymentProofService", () => {
  beforeEach(resetAllMocks);

  test("rejects expired deadline and marks booking CANCELED", async () => {
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: "b-1",
      userId: "user-1",
      status: "WAITING_FOR_PAYMENT",
      paymentDeadline: new Date("2020-01-01T00:00:00.000Z"),
      paymentProof: null,
    });
    mockPrisma.booking.update.mockResolvedValue({ id: "b-1", status: "CANCELED" });

    await expect(
      uploadPaymentProofService("b-1", "user-1", Buffer.from("img")),
    ).rejects.toThrow(ConflictError);
    expect(mockPrisma.booking.update).toHaveBeenCalledTimes(1);
    expect(mockUploadImage).not.toHaveBeenCalled();
  });

  test("deletes orphaned Cloudinary image if transaction fails", async () => {
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: "b-1",
      userId: "user-1",
      status: "WAITING_FOR_PAYMENT",
      paymentDeadline: new Date("2099-01-01T00:00:00.000Z"),
      paymentProof: null,
    });
    mockUploadImage.mockResolvedValue({
      public_id: "sewaa/payment-proofs/abc",
      secure_url: "https://example.com/abc.png",
    });
    mockTrx.booking.updateMany.mockResolvedValue({ count: 0 });
    mockDeleteImage.mockResolvedValue(undefined);

    await expect(
      uploadPaymentProofService("b-1", "user-1", Buffer.from("img")),
    ).rejects.toThrow(ConflictError);
    expect(mockDeleteImage).toHaveBeenCalledWith("sewaa/payment-proofs/abc");
  });
});
