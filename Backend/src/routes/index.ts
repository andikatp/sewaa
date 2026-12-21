import { Router } from "express";
import bookingRoutes from "./booking.route";
import tenantRoutes from "./tenant.route";

const router = Router();

router.use("/bookings", bookingRoutes);
router.use("/tenant", tenantRoutes);

export default router;
