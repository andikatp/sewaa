import { Router } from "express";
import {
  getAvailabilityReportHandler,
  getSalesReportHandler,
} from "../controllers/report.controller";
import {
  cancelTenantBookingHandler,
  confirmPaymentBookingHandler,
  getTenantBookingsHandler,
  rejectPaymentBookingHandler,
} from "../controllers/tenant.controller";
import { Role } from "../generated/prisma/enums";
import { requireRole } from "../middlewares/auth.middleware";
import { validateQuery } from "../middlewares/validate.middleware";
import {
  availabilityReportQuerySchema,
  salesReportQuerySchema,
} from "../validations/report.validation";
import { getTenantBookingsSchema } from "../validations/tenant.validation";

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

router.get(
  "/reports/sales",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  validateQuery(salesReportQuerySchema),
  getSalesReportHandler,
);

router.get(
  "/reports/availability",
  // TODO: add auth middleware
  requireRole(Role.TENANT),
  validateQuery(availabilityReportQuerySchema),
  getAvailabilityReportHandler,
);

export default router;
