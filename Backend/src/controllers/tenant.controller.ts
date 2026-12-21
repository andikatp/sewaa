import type { Request, Response } from "express";
import type { GetTenantBookings } from "../validations/tenant.validation";
import { sendSuccess } from "../utils/response";
import {
  cancelTenantBookingService,
  confirmPaymentBookingService,
  getTenantBookingsService,
  rejectPaymentBookingService,
} from "../services/tenant.service";

export async function getTenantBookingsHandler(req: Request, res: Response) {
  const query = req.query as unknown as GetTenantBookings;
  const bookings = await getTenantBookingsService(req.user!.id, query);
  return sendSuccess(res, 200, "Bookings fetched successfully", bookings);
}

export async function confirmPaymentBookingHandler(
  req: Request<{ bookingId: string }>,
  res: Response,
) {
  const confirmedBooking = await confirmPaymentBookingService(req.params.bookingId, req.user!.id);
  return sendSuccess(res, 200, "Booking confirmed successfully", confirmedBooking);
}

export async function rejectPaymentBookingHandler(
  req: Request<{ bookingId: string }>,
  res: Response,
) {
  const rejectedBooking = await rejectPaymentBookingService(req.params.bookingId, req.user!.id);
  return sendSuccess(res, 200, "Payment proof rejected successfully", rejectedBooking);
}

export async function cancelTenantBookingHandler(
  req: Request<{ bookingId: string }>,
  res: Response,
) {
  const canceledBooking = await cancelTenantBookingService(req.params.bookingId, req.user!.id);
  return sendSuccess(res, 200, "Booking canceled successfully", canceledBooking);
}
