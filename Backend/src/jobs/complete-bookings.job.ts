import { prisma } from "../configs/db.config.ts";
import { BookingStatus } from "../generated/prisma/client.ts";
import { logger } from "../libs/logger.ts";
import { addUtcDays, toWibDateOnly } from "../utils/date.utils.ts";

const DEFAULT_INTERVAL_MS = 60 * 60 * 1000;

export async function completeFinishedBookings(now = new Date()): Promise<number> {
  const today = toWibDateOnly(now);

  const activeBookings = await prisma.booking.findMany({
    where: {
      status: BookingStatus.PROCESSING,
      checkInDate: {
        lt: today,
      },
    },
    select: {
      id: true,
      checkInDate: true,
      durationNights: true,
    },
  });

  const idsToComplete = activeBookings
    .filter((booking) => addUtcDays(booking.checkInDate, booking.durationNights) <= today)
    .map((booking) => booking.id);

  if (idsToComplete.length === 0) {
    return 0;
  }

  const result = await prisma.booking.updateMany({
    where: {
      id: {
        in: idsToComplete,
      },
      status: BookingStatus.PROCESSING,
    },
    data: {
      status: BookingStatus.COMPLETED,
    },
  });

  if (result.count > 0) {
    logger.info(`Completed ${result.count} finished booking(s).`);
  }

  return result.count;
}

export function startCompleteBookingsJob(intervalMs = DEFAULT_INTERVAL_MS): () => void {
  let isRunning = false;

  const run = async () => {
    if (isRunning) return;
    isRunning = true;
    try {
      await completeFinishedBookings();
    } catch (err) {
      logger.error("Failed to complete finished bookings:", err);
    } finally {
      isRunning = false;
    }
  };

  void run();
  const timer = setInterval(run, intervalMs);
  timer.unref();

  return () => clearInterval(timer);
}
