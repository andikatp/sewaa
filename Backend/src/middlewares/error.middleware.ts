import type { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { AppError } from "../errors";
import { Prisma } from "../generated/prisma/client";
import { logger } from "../libs/logger";
import { sendError } from "../utils/response";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message);
  }

  if (err instanceof MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "File size must not exceed 1 MB." : err.message;
    return sendError(res, 400, message);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return sendError(res, 409, "A record with this value already exists.");
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034") {
    return sendError(res, 409, "Request conflict, please try again.");
  }

  logger.error("Unhandled error", err);
  return sendError(res, 500, "Internal server error");
}
