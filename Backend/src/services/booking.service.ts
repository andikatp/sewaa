

import { prisma } from "../configs/db.config";
import type { BookingInput } from "../validations/booking.validation";

export async function createTransaction(userId: string, data: BookingInput) {
    const { roomId, checkInDate, durationNights } = data;

    const now = new Date();
    const checkOutDate = new Date(checkInDate.getTime() + durationNights * 24 * 60 * 60 * 1000);

    if (checkInDate < now) {
        throw new Error("Check-in date must be in the future.");
    }

    if (durationNights < 1) {
        throw new Error("Duration must be at least 1 night.");
    }

    const room = await prisma.room.findUnique({
        where: {
            id: roomId
        }
    });

    if (!room) {
        throw new Error("Room does not exist");
    }

    const isRoomBlocked = await prisma.roomBlockedDate.findFirst({
        where: {
            roomId: roomId,
            date: { gte: checkInDate, lt: checkOutDate },
        }
    })

    if (isRoomBlocked) {
        throw new Error("Room is not available");
    }

    return prisma.$transaction(async (trx) => {




        const price = room.basePrice * durationNights;
    })
}