import { Router } from "express";
import {
  renderRegister,
  renderAdmin,
  renderLogin,
  renderPublicPage,
  handleLogin,
  // Add these to auth.controller.js if not yet exported:
  // handleLogout,
  // getCurrentUser,
} from "../controllers/auth.controller.js";
import { requireLogin } from "../middleware/auth.middleware.js";

import {
  searchFlights,
  flightDetails,
  bookingForm,
  createBooking,
  paymentPage,
  payBooking,
  confirmationPage,
  myBookings,
  cancelPage,
  cancelBooking,
} from "../controllers/booking.controller.js";

import { getMyProfile, updateMyProfile } from "../controllers/profile.controller.js";

const router = Router();

// --- Auth & Views ---
router.get("/register", renderRegister);
router.get("/admin", renderAdmin);
router.get("/loginvalue", renderLogin); // optional: keep if login page still uses it
router.get("/publicpage", renderPublicPage);

router.post("/api/login", handleLogin);
// router.post("/api/logout", handleLogout);
// router.get("/api/me", requireLogin, getCurrentUser);

// --- Flights (all behind requireLogin) ---
router.get("/api/flights", requireLogin, searchFlights);
router.get("/api/flights/:id", requireLogin, flightDetails);

// --- Bookings ---
// Distinct path for the form page so GET /api/bookings cleanly serves myBookings
router.get("/api/bookings/new", requireLogin, bookingForm);
// Expects { flightId, ...passenger } in req.body
router.post("/api/bookings", requireLogin, createBooking);

router.get("/api/bookings/:id/pay", requireLogin, paymentPage);
router.post("/api/bookings/:id/pay", requireLogin, payBooking);

router.get("/api/bookings/:id", requireLogin, confirmationPage);
router.get("/api/bookings", requireLogin, myBookings);

router.get("/api/bookings/:id/cancel", requireLogin, cancelPage);
router.post("/api/bookings/:id/cancel", requireLogin, cancelBooking);

// --- Profile ---
router.get("/api/profile", requireLogin, getMyProfile);
router.put("/api/profile", requireLogin, updateMyProfile);
// Optional fallback if an HTML <form method="post"> still posts to /api/profile:
router.post("/api/profile", requireLogin, updateMyProfile);

export default router;