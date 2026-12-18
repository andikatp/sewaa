import { z } from "zod";
import { BookingStatus } from "../generated/prisma/enums";

export const bookingSchema = z.object({
    roomId: z.uuid("Invalid room id."),
    checkInDate: z.coerce.date("Invalid check in date."),
    durationNights: z.number("Invalid duration").int("Duration must be an integer").positive("Duration must be positive"),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const getCustomerTransactionsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    status: z.enum(BookingStatus).optional(),
    checkInDate: z.coerce.date("Invalid check in date.").optional(),
    orderNumber: z.string().trim().min(1).optional(),
});

export type GetCustomerTransactionsQuery = z.infer<
    typeof getCustomerTransactionsQuerySchema
>;
