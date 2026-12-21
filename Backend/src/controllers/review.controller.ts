import type { Request, Response } from "express";
import { createReviewService } from "../services/review.service";
import { sendSuccess } from "../utils/response";
import type { CreateReviewInput } from "../validations/review.validation";

export async function createReviewHandler(
  req: Request<{ bookingId: string }, unknown, CreateReviewInput>,
  res: Response,
) {
  const review = await createReviewService(req.params.bookingId, req.user!.id, req.body);
  return sendSuccess(res, 201, "Review created successfully", review);
}
