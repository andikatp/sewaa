import { beforeEach, describe, expect, mock, test } from "bun:test";
import { ConflictError, NotFoundError } from "../src/errors/index.ts";

const mockPrisma = {
  booking: {
    findFirst: mock(),
  },
  property: {
    findUnique: mock(),
  },
  review: {
    create: mock(),
    findFirst: mock(),
    findMany: mock(),
    aggregate: mock(),
    update: mock(),
  },
};

mock.module("../src/configs/db.config", () => ({ prisma: mockPrisma }));

const { createReviewService, getPropertyReviewsService, replyReviewService } =
  await import("../src/services/review.service.ts");

describe("createReviewService", () => {
  beforeEach(() => {
    mockPrisma.booking.findFirst.mockReset();
    mockPrisma.property.findUnique.mockReset();
    mockPrisma.review.create.mockReset();
    mockPrisma.review.findFirst.mockReset();
    mockPrisma.review.findMany.mockReset();
    mockPrisma.review.aggregate.mockReset();
    mockPrisma.review.update.mockReset();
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

describe("getPropertyReviewsService", () => {
  beforeEach(() => {
    mockPrisma.property.findUnique.mockReset();
    mockPrisma.review.findMany.mockReset();
    mockPrisma.review.aggregate.mockReset();
  });

  test("throws NotFoundError when property does not exist", async () => {
    mockPrisma.property.findUnique.mockResolvedValue(null);

    await expect(getPropertyReviewsService("prop-missing")).rejects.toThrow(NotFoundError);
    expect(mockPrisma.review.findMany).not.toHaveBeenCalled();
  });

  test("returns reviews with rounded averageRating", async () => {
    const now = new Date("2026-12-21T00:00:00.000Z");
    mockPrisma.property.findUnique.mockResolvedValue({ id: "prop-1" });
    mockPrisma.review.findMany.mockResolvedValue([
      {
        id: "rev-1",
        rating: 5,
        comment: "Clean room!",
        tenantReply: "Thanks!",
        createdAt: now,
        user: { name: "Budi" },
      },
    ]);
    mockPrisma.review.aggregate.mockResolvedValue({ _avg: { rating: 4.6666 } });

    const result = await getPropertyReviewsService("prop-1");

    expect(result).toEqual({
      reviews: [
        {
          id: "rev-1",
          rating: 5,
          comment: "Clean room!",
          tenantReply: "Thanks!",
          createdAt: now,
          user: { name: "Budi" },
        },
      ],
      averageRating: 4.7,
    });
  });

  test("returns averageRating 0 when property has no reviews", async () => {
    mockPrisma.property.findUnique.mockResolvedValue({ id: "prop-1" });
    mockPrisma.review.findMany.mockResolvedValue([]);
    mockPrisma.review.aggregate.mockResolvedValue({ _avg: { rating: null } });

    const result = await getPropertyReviewsService("prop-1");

    expect(result).toEqual({ reviews: [], averageRating: 0 });
  });
});

describe("replyReviewService", () => {
  beforeEach(() => {
    mockPrisma.review.findFirst.mockReset();
    mockPrisma.review.update.mockReset();
  });

  test("throws NotFoundError when review does not exist for tenant", async () => {
    mockPrisma.review.findFirst.mockResolvedValue(null);

    await expect(
      replyReviewService("rev-1", "tenant-1", { tenantReply: "Thank you!" }),
    ).rejects.toThrow(NotFoundError);
    expect(mockPrisma.review.update).not.toHaveBeenCalled();
  });

  test("saves tenantReply when tenant owns the property", async () => {
    mockPrisma.review.findFirst.mockResolvedValue({ id: "rev-1" });
    const updatedReview = {
      id: "rev-1",
      bookingId: "b-1",
      userId: "user-1",
      propertyId: "prop-1",
      rating: 5,
      comment: "Great!",
      tenantReply: "Thank you for staying!",
      createdAt: new Date("2026-12-21T00:00:00.000Z"),
    };
    mockPrisma.review.update.mockResolvedValue(updatedReview);

    const result = await replyReviewService("rev-1", "tenant-1", {
      tenantReply: "Thank you for staying!",
    });

    expect(mockPrisma.review.findFirst).toHaveBeenCalledWith({
      where: {
        id: "rev-1",
        property: { tenantId: "tenant-1" },
      },
      select: { id: true },
    });
    expect(mockPrisma.review.update).toHaveBeenCalledWith({
      where: { id: "rev-1" },
      data: { tenantReply: "Thank you for staying!" },
    });
    expect(result).toEqual(updatedReview);
  });
});
