import { prisma } from "../configs/db.config";
import { ConflictError, NotFoundError } from "../errors";
import { BookingStatus } from "../generated/prisma/enums";
import type { CreateReviewInput, ReplyReviewInput } from "../validations/review.validation";

export async function createReviewService(
  bookingId: string,
  userId: string,
  data: CreateReviewInput,
) {
  const { comment, rating } = data;

  const existingBooking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      userId,
    },
    select: {
      id: true,
      status: true,
      room: {
        select: {
          propertyId: true,
        },
      },
      review: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!existingBooking) {
    throw new NotFoundError("Booking not found");
  }

  if (existingBooking.status !== BookingStatus.COMPLETED) {
    throw new ConflictError("Only completed bookings can be reviewed");
  }

  if (existingBooking.review) {
    throw new ConflictError("Booking has already been reviewed");
  }

  return await prisma.review.create({
    data: {
      bookingId: existingBooking.id,
      userId,
      propertyId: existingBooking.room.propertyId,
      rating,
      comment,
    },
  });
}

export async function getPropertyReviewsService(propertyId: string) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true },
  });

  if (!property) {
    throw new NotFoundError("Property not found");
  }

  const [reviews, ratingStats] = await Promise.all([
    prisma.review.findMany({
      where: { propertyId },
      select: {
        id: true,
        rating: true,
        comment: true,
        tenantReply: true,
        createdAt: true,
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.review.aggregate({
      where: { propertyId },
      _avg: {
        rating: true,
      },
    }),
  ]);

  const averageRating =
    ratingStats._avg.rating !== null ? Number(ratingStats._avg.rating.toFixed(1)) : 0;

  return {
    reviews,
    averageRating,
  };
}

export async function replyReviewService(
  reviewId: string,
  tenantId: string,
  data: ReplyReviewInput,
) {
  const existingReview = await prisma.review.findFirst({
    where: {
      id: reviewId,
      property: {
        tenantId,
      },
    },
    select: {
      id: true,
    },
  });

  if (!existingReview) {
    throw new NotFoundError("Review not found");
  }

  return await prisma.review.update({
    where: { id: existingReview.id },
    data: {
      tenantReply: data.tenantReply,
    },
  });
}
