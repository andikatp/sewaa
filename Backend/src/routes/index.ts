import { Router } from "express";
import bookingRoutes from "./booking.route";
import reviewRoutes from "./review.route";
import tenantRoutes from "./tenant.route";

const router = Router();

router.use("/bookings", bookingRoutes);
router.use("/bookings", reviewRoutes);
router.use("/tenant", tenantRoutes);

export default router;
