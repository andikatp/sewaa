import { prisma } from "../configs/db.config";
import { ConflictError, NotFoundError } from "../errors";
import { BookingStatus } from "../generated/prisma/enums";
import type { CreateReviewInput } from "../validations/review.validation";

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
