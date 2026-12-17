import { Router } from "express";
import {
  renderDashboard,
  renderReports,
  renderFlights,
  renderRoutes,
  renderAircraft,
  renderSchedule,
  renderPayment,
  renderNotifications,
  renderBookings,
  renderSeats,
  renderSettings
} from "../controllers/dashboard.controller.js";

const router = Router();

router.get("/dashboard", renderDashboard);
router.get("/reportandanalysis", renderReports);
router.get("/flightmanagement", renderFlights);
router.get("/routesandairports", renderRoutes);
router.get("/aircraftmanagement", renderAircraft);
router.get("/shedule", renderSchedule);
router.get("/payment", renderPayment);
router.get("/notifications", renderNotifications);
router.get("/bookings", renderBookings);
router.get("/seatmanagement", renderSeats);
router.get("/settings", renderSettings);

export default router;