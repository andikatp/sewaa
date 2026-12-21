import { z } from "zod";
import { BookingStatus } from "../generated/prisma/enums";

export const getTenantBookingsSchema = z.object({
  orderNumber: z.string().trim().min(1).optional(),
  propertyId: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(BookingStatus).optional(),
});

export type GetTenantBookings = z.infer<typeof getTenantBookingsSchema>;
