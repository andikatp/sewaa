import { prisma } from "../configs/db.config";
import { ConflictError, NotFoundError, ValidationError } from "../errors";
import type { Prisma } from "../generated/prisma/client";
import { generateBookingId } from "../utils/booking.id.generator";
import { addUtcDays, getStayDates, toUtcDateOnly } from "../utils/date.utils";
import type {
    BookingInput,
    GetCustomerTransactionsQuery,
} from "../validations/booking.validation";

export async function bookingService(userId: string, data: BookingInput) {
    const { roomId, checkInDate, durationNights } = data;

    const now = new Date();
    const today = toUtcDateOnly(now);
    const normalizedCheckIn = toUtcDateOnly(checkInDate);

    if (normalizedCheckIn < today) {
        throw new ValidationError("Check-in date cannot be in the past.");
    }

    const stayDates = getStayDates(normalizedCheckIn, durationNights);
    const lastNight = stayDates[stayDates.length - 1]!;
    const checkOutDate = addUtcDays(normalizedCheckIn, durationNights);

    return await prisma.$transaction(
        async (trx) => {
            const room = await trx.room.findUnique({
                where: { id: roomId },
            });

            if (!room) {
                throw new NotFoundError("Room does not exist");
            }

            const isRoomBlocked = await trx.roomBlockedDate.findFirst({
                where: {
                    roomId,
                    date: { in: stayDates },
                },
            });

            if (isRoomBlocked) {
                const errorMessage = `Room is not available ${durationNights !== 1 ? "in this range" : "on this selected date"}`;
                throw new ConflictError(errorMessage);
            }

            const activeBookings = await trx.booking.findMany({
                where: {
                    roomId,
                    checkInDate: { lt: checkOutDate },
                    status: { not: "CANCELED" },
                    OR: [
                        { status: { not: "WAITING_FOR_PAYMENT" } },
                        { paymentDeadline: { gt: now } },
                    ],
                },
                select: {
                    checkInDate: true,
                    durationNights: true,
                },
            });

            const hasOverlaps = activeBookings.some((booking) => {
                const existingCheckOut = addUtcDays(booking.checkInDate, booking.durationNights);
                return existingCheckOut > normalizedCheckIn;
            });

            if (hasOverlaps) {
                const errorMessage = `Room is already booked ${durationNights !== 1 ? "in this range" : "on this selected date"}`;
                throw new ConflictError(errorMessage);
            }

            const peakSeasonRates = await trx.peakSeasonRate.findMany({
                where: {
                    roomId,
                    startDate: { lte: lastNight },
                    endDate: { gte: normalizedCheckIn },
                },
            });

            const totalPrice = stayDates.reduce((sum, date) => {
                const peakSeason = peakSeasonRates.find(
                    (rate) => rate.startDate <= date && rate.endDate >= date
                );

                if (!peakSeason) {
                    return sum + room.basePrice;
                }

                if (peakSeason.adjustmentType === "PERCENTAGE") {
                    return (
                        sum +
                        Math.round(room.basePrice + (room.basePrice * peakSeason.adjustmentValue) / 100)
                    );
                }

                return sum + room.basePrice + peakSeason.adjustmentValue;
            }, 0);

            const paymentDeadline = new Date(now.getTime() + 2 * 60 * 60 * 1000);

            return await trx.booking.create({
                data: {
                    userId,
                    roomId,
                    checkInDate: normalizedCheckIn,
                    durationNights,
                    totalPrice,
                    orderNumber: generateBookingId(),
                    paymentDeadline,
                },
            });
        },
        { isolationLevel: "Serializable" }
    );
}

export async function getCustomerTransactionsService(
    userId: string,
    query: Partial<GetCustomerTransactionsQuery> = {},
) {
    const { page = 1, limit = 10, status, checkInDate, orderNumber } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {
        userId,
        ...(status && { status }),
        ...(checkInDate && { checkInDate: toUtcDateOnly(checkInDate) }),
        ...(orderNumber && {
            orderNumber: { contains: orderNumber, mode: "insensitive" },
        }),
    };

    const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        }),
        prisma.booking.count({ where }),
    ]);

    return {
        bookings,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}
