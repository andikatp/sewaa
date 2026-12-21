import type { Request, Response } from "express";
import type { GetTenantBookings } from "../validations/tenant.validation";
import { sendSuccess } from "../utils/response";
import { getTenantBookingsService } from "../services/tenant.service";

export async function getTenantBookingsHandler(req: Request, res: Response) {
  const query = req.query as unknown as GetTenantBookings;
  const bookings = await getTenantBookingsService(req.user!.id, query);
  return sendSuccess(res, 200, "Bookings fetched successfully", bookings);
}
