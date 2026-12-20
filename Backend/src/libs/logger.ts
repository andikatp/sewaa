import pino from "pino";
import { APP_CONFIG } from "../configs/app.config.ts";

const isProd = process.env.NODE_ENV === "production";

export const pinoLogger = pino({
  level: process.env.LOG_LEVEL || (isProd ? "info" : "debug"),
  base: {
    version: APP_CONFIG.version,
  },
  ...(isProd
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      }),
});

export const logger = {
  info(message: string, ...meta: unknown[]): void {
    if (meta.length > 0) {
      pinoLogger.info({ meta }, message);
    } else {
      pinoLogger.info(message);
    }
  },

  warn(message: string, ...meta: unknown[]): void {
    if (meta.length > 0) {
      pinoLogger.warn({ meta }, message);
    } else {
      pinoLogger.warn(message);
    }
  },

  error(message: string, error?: unknown): void {
    if (error !== undefined) {
      pinoLogger.error({ err: error }, message);
    } else {
      pinoLogger.error(message);
    }
  },

  debug(message: string, ...meta: unknown[]): void {
    if (meta.length > 0) {
      pinoLogger.debug({ meta }, message);
    } else {
      pinoLogger.debug(message);
    }
  },
};
