import { Router } from "express";
import { getPropertyReviewsHandler } from "../controllers/review.controller";

const router = Router();

router.get("/:propertyId/reviews", getPropertyReviewsHandler);

export default router;
