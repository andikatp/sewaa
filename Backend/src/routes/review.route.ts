import { Router } from "express";
import { replyReviewHandler } from "../controllers/review.controller";
import { Role } from "../generated/prisma/enums";
import { requireRole } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { replyReviewSchema } from "../validations/review.validation";

const router = Router();

router.patch(
  "/:reviewId/reply",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  validateBody(replyReviewSchema),
  replyReviewHandler,
);

export default router;
