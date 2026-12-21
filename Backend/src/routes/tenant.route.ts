import { Router } from "express";
import { getTenantBookingsHandler } from "../controllers/tenant.controller";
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

export default router;
