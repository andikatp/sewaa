import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { sendError } from "../utils/response";

export function validateBody<T extends z.ZodType>(schema: T) {
    return (req: Request, res: Response, next: NextFunction) => {
        const parsed = schema.safeParse(req.body);

        if (!parsed.success) {
            return sendError(
                res,
                400,
                "Validation error",
                z.flattenError(parsed.error).fieldErrors,
            );
        }

        req.body = parsed.data;
        next();
    };
}

export function validateQuery<T extends z.ZodType>(schema: T) {
    return (req: Request, res: Response, next: NextFunction) => {
        const parsed = schema.safeParse(req.query);

        if (!parsed.success) {
            return sendError(
                res,
                400,
                "Validation error",
                z.flattenError(parsed.error).fieldErrors,
            );
        }

        Object.defineProperty(req, "query", {
            value: parsed.data,
            writable: true,
            configurable: true,
        });
        next();
    };
}
