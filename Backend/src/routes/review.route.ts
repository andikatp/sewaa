import { Router } from "express";
import { createReviewHandler } from "../controllers/review.controller";
import { requireRole } from "../middlewares/auth.middleware";
import { Role } from "../generated/prisma/enums";
import { validateBody } from "../middlewares/validate.middleware";
import { createReviewSchema } from "../validations/review.validation";

const router = Router();

router.post(
  "/:bookingId/review",
  // TODO: add auth middleware
  requireRole(Role.USER),
  validateBody(createReviewSchema),
  createReviewHandler,
);

export default router;
