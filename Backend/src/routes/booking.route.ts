import { Router } from "express";
import {
  bookingHandler,
  cancelBookingHandler,
  getBookingByIdHandler,
  getCustomerBookingsHandler,
  uploadPaymentProofHandler,
} from "../controllers/booking.controller";
import { Role } from "../generated/prisma/enums";
import { requireRole } from "../middlewares/auth.middleware";
import { uploadPaymentProof } from "../middlewares/upload.middleware";
import { validateBody, validateQuery } from "../middlewares/validate.middleware";
import {
  bookingSchema,
  getCustomerTransactionsQuerySchema,
} from "../validations/booking.validation";
import { createReviewSchema } from "../validations/review.validation";
import { createReviewHandler } from "../controllers/review.controller";

const router = Router();

router.post(
  "/",
  // TODO: add auth middleware
  requireRole(Role.USER),
  validateBody(bookingSchema),
  bookingHandler,
);

router.get(
  "/",
  // TODO: add auth middleware
  requireRole(Role.USER),
  validateQuery(getCustomerTransactionsQuerySchema),
  getCustomerBookingsHandler,
);

router.get(
  "/:bookingId",
  // TODO: add auth middleware
  requireRole(Role.USER, Role.TENANT),
  getBookingByIdHandler,
);

router.patch(
  "/:bookingId/cancel",
  // TODO: add auth middleware
  requireRole(Role.USER),
  cancelBookingHandler,
);

router.post(
  "/:bookingId/payment-proof",
  // TODO: add auth middleware
  requireRole(Role.USER),
  uploadPaymentProof,
  uploadPaymentProofHandler,
);

router.post(
  "/:bookingId/review",
  // TODO: add auth middleware
  requireRole(Role.USER),
  validateBody(createReviewSchema),
  createReviewHandler,
);

export default router;
