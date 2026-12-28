import { prisma } from "../configs/db.config.ts";
import { BookingStatus } from "../generated/prisma/client.ts";
import { logger } from "../libs/logger.ts";

const DEFAULT_INTERVAL_MS = 5 * 60 * 1000;

export async function cancelExpiredBookings(): Promise<number> {
  const result = await prisma.booking.updateMany({
    where: {
      status: BookingStatus.WAITING_FOR_PAYMENT,
      paymentDeadline: {
        lte: new Date(),
      },
    },
    data: {
      status: BookingStatus.CANCELED,
    },
  });

  if (result.count > 0) {
    logger.info(`Canceled ${result.count} expired booking(s).`);
  }

  return result.count;
}

export function startExpireBookingsJob(intervalMs = DEFAULT_INTERVAL_MS): () => void {
  let isRunning = false;

  const run = async () => {
    if (isRunning) return;
    isRunning = true;
    try {
      await cancelExpiredBookings();
    } catch (err) {
      logger.error("Failed to cancel expired bookings:", err);
    } finally {
      isRunning = false;
    }
  };

  void run();
  const timer = setInterval(run, intervalMs);
  timer.unref();

  return () => clearInterval(timer);
}
