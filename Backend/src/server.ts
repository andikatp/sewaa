import app from "./app.ts";
import { APP_CONFIG } from "./configs/app.config.ts";
import { prisma } from "./configs/db.config.ts";
import { startCheckInReminderJob } from "./jobs/check-in-reminder.job.ts";
import { startCompleteBookingsJob } from "./jobs/complete-bookings.job.ts";
import { startExpireBookingsJob } from "./jobs/expire-bookings.job.ts";
import { logger } from "./libs/logger.ts";

const stopExpireBookingsJob = startExpireBookingsJob();
const stopCompleteBookingsJob = startCompleteBookingsJob();
const stopCheckInReminderJob = startCheckInReminderJob();

const server = app.listen(APP_CONFIG.port, "0.0.0.0", () => {
  logger.info(
    `Server running on http://localhost:${APP_CONFIG.port} (Version: ${APP_CONFIG.version})`,
  );
});

let isShuttingDown = false;
const shutdown = (signal: string, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info(`${signal} received - shutting down gracefully...`);
  stopExpireBookingsJob();
  stopCompleteBookingsJob();
  stopCheckInReminderJob();
  const forceExitTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out - forcing exit.");
    process.exit(exitCode || 1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(async () => {
    try {
      await prisma.$disconnect();
      logger.info("Server closed.");
    } catch (err) {
      logger.error("Error disconnecting Prisma:", err);
      exitCode = 1;
    } finally {
      clearTimeout(forceExitTimer);
      process.exit(exitCode);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM", 0));
process.on("SIGINT", () => shutdown("SIGINT", 0));
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection:", reason);
  shutdown("unhandledRejection", 1);
});
