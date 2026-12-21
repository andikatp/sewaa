import { beforeEach, describe, expect, mock, test } from "bun:test";
import { ConflictError, NotFoundError } from "../src/errors/index.ts";

const mockPrisma = {
  booking: {
    findFirst: mock(),
  },
  review: {
    create: mock(),
  },
};

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));

const { createReviewService } = await import("../src/services/review.service.ts");

describe("createReviewService", () => {
  beforeEach(() => {
    mockPrisma.booking.findFirst.mockReset();
    mockPrisma.review.create.mockReset();
  });

  test("throws NotFoundError when booking does not exist for user", async () => {
    mockPrisma.booking.findFirst.mockResolvedValue(null);

    await expect(
      createReviewService("b-1", "user-1", { rating: 5, comment: "Great stay!" }),
    ).rejects.toThrow(NotFoundError);
    expect(mockPrisma.review.create).not.toHaveBeenCalled();
  });

  test("throws ConflictError when booking is not COMPLETED", async () => {
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: "b-1",
      status: "PROCESSING",
      room: { propertyId: "prop-1" },
      review: null,
    });

    await expect(
      createReviewService("b-1", "user-1", { rating: 5, comment: "Great stay!" }),
    ).rejects.toThrow(ConflictError);
    expect(mockPrisma.review.create).not.toHaveBeenCalled();
  });

  test("throws ConflictError when booking already has a review", async () => {
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: "b-1",
      status: "COMPLETED",
      room: { propertyId: "prop-1" },
      review: { id: "rev-1" },
    });

    await expect(
      createReviewService("b-1", "user-1", { rating: 5, comment: "Great stay!" }),
    ).rejects.toThrow(ConflictError);
    expect(mockPrisma.review.create).not.toHaveBeenCalled();
  });

  test("creates review using propertyId from booking room", async () => {
    mockPrisma.booking.findFirst.mockResolvedValue({
      id: "b-1",
      status: "COMPLETED",
      room: { propertyId: "prop-1" },
      review: null,
    });
    const createdReview = {
      id: "rev-1",
      bookingId: "b-1",
      userId: "user-1",
      propertyId: "prop-1",
      rating: 5,
      comment: "Great stay!",
      tenantReply: null,
      createdAt: new Date("2026-12-21T00:00:00.000Z"),
    };
    mockPrisma.review.create.mockResolvedValue(createdReview);

    const result = await createReviewService("b-1", "user-1", {
      rating: 5,
      comment: "Great stay!",
    });

    expect(mockPrisma.review.create).toHaveBeenCalledWith({
      data: {
        bookingId: "b-1",
        userId: "user-1",
        propertyId: "prop-1",
        rating: 5,
        comment: "Great stay!",
      },
    });
    expect(result).toEqual(createdReview);
  });
});
