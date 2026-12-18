import { z } from "zod";

export const bookingSchema = z.object({
    roomId: z.uuid("Invalid room id."),
    checkInDate: z.coerce.date("Invalid check in date."),
    durationNights: z.number("Invalid duration").int("Duration must be an integer").positive("Duration must be positive"),
});

export type BookingInput = z.infer<typeof bookingSchema>