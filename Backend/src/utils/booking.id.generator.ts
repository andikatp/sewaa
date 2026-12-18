import { randomBytes } from "node:crypto";

export function generateBookingId(): string {
    const randomSuffix = randomBytes(3).toString("hex").toUpperCase();
    return `ORD-${randomSuffix}`;
}