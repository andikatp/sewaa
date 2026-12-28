import { prisma } from "../configs/db.config.ts";
import { BookingStatus } from "../generated/prisma/client.ts";
import { logger } from "../libs/logger.ts";
import { sendCheckInReminderEmail } from "../libs/mailer.ts";
import { addUtcDays, toWibDateOnly } from "../utils/date.utils.ts";

const DEFAULT_INTERVAL_MS = 60 * 60 * 1000;

export async function sendCheckInReminders(now = new Date()): Promise<number> {
  const tomorrow = addUtcDays(toWibDateOnly(now), 1);

  const bookings = await prisma.booking.findMany({
    where: {
      status: BookingStatus.PROCESSING,
      checkInDate: tomorrow,
      checkInReminderSentAt: null,
    },
    select: {
      id: true,
      orderNumber: true,
      checkInDate: true,
      durationNights: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      room: {
        select: {
          name: true,
          capacity: true,
          property: {
            select: {
              name: true,
              city: true,
            },
          },
        },
      },
    },
  });

  let sentCount = 0;

  for (const booking of bookings) {
    try {
      await sendCheckInReminderEmail({
        to: booking.user.email,
        guestName: booking.user.name,
        orderNumber: booking.orderNumber,
        checkInDate: booking.checkInDate,
        checkOutDate: addUtcDays(booking.checkInDate, booking.durationNights),
        durationNights: booking.durationNights,
        propertyName: booking.room.property.name,
        propertyCity: booking.room.property.city,
        roomName: booking.room.name,
        roomCapacity: booking.room.capacity,
      });

      await prisma.booking.update({
        where: { id: booking.id },
        data: { checkInReminderSentAt: now },
      });

      sentCount += 1;
    } catch (err) {
      logger.error(
        `Failed to send check-in reminder for booking ${booking.orderNumber} to ${booking.user.email}:`,
        err,
      );
    }
  }

  if (sentCount > 0) {
    logger.info(`Sent ${sentCount} check-in reminder email(s).`);
  }

  return sentCount;
}

export function startCheckInReminderJob(intervalMs = DEFAULT_INTERVAL_MS): () => void {
  let isRunning = false;

  const run = async () => {
    if (isRunning) return;
    isRunning = true;
    try {
      await sendCheckInReminders();
    } catch (err) {
      logger.error("Failed to send check-in reminders:", err);
    } finally {
      isRunning = false;
    }
  };

  void run();
  const timer = setInterval(run, intervalMs);
  timer.unref();

  return () => clearInterval(timer);
}
