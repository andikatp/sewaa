import { z } from "zod";

export const salesReportQuerySchema = z
  .object({
    from: z.coerce.date("Invalid 'from' date."),
    to: z.coerce.date("Invalid 'to' date."),
    propertyId: z.uuid("Invalid property id.").optional(),
    sort: z.enum(["date", "totalRevenue"]).default("date"),
  })
  .refine((data) => data.from <= data.to, {
    message: "'from' date must be before or equal to 'to' date.",
    path: ["to"],
  });

export const availabilityReportQuerySchema = z.object({
  propertyId: z.uuid("Invalid property id.").optional(),
  roomId: z.uuid("Invalid room id.").optional(),
  month: z
    .string()
    .trim()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Invalid month format. Expected YYYY-MM."),
});

export type SalesReportQuery = z.infer<typeof salesReportQuerySchema>;
export type AvailabilityReportQuery = z.infer<typeof availabilityReportQuerySchema>;
