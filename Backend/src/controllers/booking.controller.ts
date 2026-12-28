import type { Request, Response } from "express";
import { ValidationError } from "../errors";
import {
  bookingService,
  cancelBookingService,
  getBookingByIdService,
  getCustomerBookingsService,
  uploadPaymentProofService,
} from "../services/booking.service";
import { sendSuccess } from "../utils/response";
import type { BookingInput, GetCustomerTransactionsQuery } from "../validations/booking.validation";

export async function bookingHandler(req: Request<unknown, unknown, BookingInput>, res: Response) {
  const booking = await bookingService(req.user!.id, req.body);
  return sendSuccess(res, 201, "Booking created successfully", booking);
}

export async function getCustomerBookingsHandler(req: Request, res: Response) {
  const query = req.query as unknown as GetCustomerTransactionsQuery;
  const bookings = await getCustomerBookingsService(req.user!.id, query);
  return sendSuccess(res, 200, "Customer bookings retrieved successfully", bookings);
}

export async function getBookingByIdHandler(req: Request<{ bookingId: string }>, res: Response) {
  const booking = await getBookingByIdService(req.params.bookingId, req.user!.id, req.user!.role);
  return sendSuccess(res, 200, "Booking retrieved successfully", booking);
}

export async function cancelBookingHandler(req: Request<{ bookingId: string }>, res: Response) {
  const booking = await cancelBookingService(req.params.bookingId, req.user!.id);
  return sendSuccess(res, 200, "Booking canceled successfully", booking);
}

export async function uploadPaymentProofHandler(
  req: Request<{ bookingId: string }>,
  res: Response,
) {
  if (!req.file) {
    throw new ValidationError("Payment proof file is required.");
  }

  const booking = await uploadPaymentProofService(
    req.params.bookingId,
    req.user!.id,
    req.file.buffer,
  );
  return sendSuccess(res, 201, "Payment proof uploaded successfully", booking);
}
