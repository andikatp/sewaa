import type { Request, Response } from "express";
import {
  createReviewService,
  getPropertyReviewsService,
  replyReviewService,
} from "../services/review.service";
import { sendSuccess } from "../utils/response";
import type { CreateReviewInput, ReplyReviewInput } from "../validations/review.validation";

export async function createReviewHandler(
  req: Request<{ bookingId: string }, unknown, CreateReviewInput>,
  res: Response,
) {
  const review = await createReviewService(req.params.bookingId, req.user!.id, req.body);
  return sendSuccess(res, 201, "Review created successfully", review);
}

export async function getPropertyReviewsHandler(
  req: Request<{ propertyId: string }>,
  res: Response,
) {
  const result = await getPropertyReviewsService(req.params.propertyId);
  return sendSuccess(res, 200, "Property reviews retrieved successfully", result);
}

export async function replyReviewHandler(
  req: Request<{ reviewId: string }, unknown, ReplyReviewInput>,
  res: Response,
) {
  const review = await replyReviewService(req.params.reviewId, req.user!.id, req.body);
  return sendSuccess(res, 200, "Reply saved successfully", review);
}
