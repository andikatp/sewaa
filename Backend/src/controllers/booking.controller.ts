import type { Request, Response } from "express";
import { bookingService } from "../services/booking.service";
import { sendSuccess } from "../utils/response";
import type { BookingInput } from "../validations/booking.validation";

export async function bookingHandler(
    req: Request<unknown, unknown, BookingInput>,
    res: Response,
) {
    const booking = await bookingService(req.user!.id, req.body);

    return sendSuccess(res, 201, "Booking created successfully", booking);
}
