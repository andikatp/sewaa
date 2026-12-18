import { Router } from "express";
import {
  bookingHandler,
  cancelBookingHandler,
  getBookingByIdHandler,
  getCustomerBookingsHandler,
} from "../controllers/booking.controller";
import { Role } from "../generated/prisma/enums";
import { requireRole } from "../middlewares/auth.middleware";
import { validateBody, validateQuery } from "../middlewares/validate.middleware";
import {
  bookingSchema,
  getCustomerTransactionsQuerySchema,
} from "../validations/booking.validation";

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

export default router;
