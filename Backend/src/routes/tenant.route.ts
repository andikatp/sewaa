import { Router } from "express";
import {
  cancelTenantBookingHandler,
  confirmPaymentBookingHandler,
  getTenantBookingsHandler,
  rejectPaymentBookingHandler,
} from "../controllers/tenant.controller";
import { requireRole } from "../middlewares/auth.middleware";
import { Role } from "../generated/prisma/enums";
import { getTenantBookingsSchema } from "../validations/tenant.validation";
import { validateQuery } from "../middlewares/validate.middleware";

const router = Router();

router.get(
  "/bookings",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  validateQuery(getTenantBookingsSchema),
  getTenantBookingsHandler,
);

router.patch(
  "/bookings/:bookingId/confirm",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  confirmPaymentBookingHandler,
);

router.patch(
  "/bookings/:bookingId/reject",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  rejectPaymentBookingHandler,
);

router.patch(
  "/bookings/:bookingId/cancel",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  cancelTenantBookingHandler,
);

export default router;
