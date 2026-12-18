import type { NextFunction, Request, Response } from "express";
import { AuthenticationError, ForbiddenError } from "../errors";
import type { Role } from "../generated/prisma/enums";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                name: string;
                role: Role;
            };
            sessionId?: string;
        }
    }
}

export function requireRole(...allowedRoles: Role[]) {
    return (req: Request, _res: Response, next: NextFunction) => {
        if (!req.user) {
            throw new AuthenticationError("Unauthorized");
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw new ForbiddenError(
                "Forbidden. You do not have permission to access this resource.",
            );
        }

        next();
    };
}
