import { Router } from "express";
import { bookingHandler } from "../controllers/booking.controller";
import { Role } from "../generated/prisma/enums";
import { requireRole } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { bookingSchema } from "../validations/booking.validation";

const router = Router();

router.post(
    "/",
    requireRole(Role.USER),
    validateBody(bookingSchema),
    bookingHandler,
);

export default router;
