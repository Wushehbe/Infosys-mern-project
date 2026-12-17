import { Router } from "express";
import * as portal from "../controllers/portal.controller.js";
import upload from "../middleware/upload.middleware.js";
import { requireLogin } from "../middleware/auth.middleware.js";
import requireAdmin from "../middleware/requireAdmin.js";
const router = Router();

router.use(requireLogin);
// portal.routes.js, above router.use(requireLogin) is wrong; put it after it
router.use("/passengers", requireAdmin);
router.get("/publicpage", (req, res) =>
  res.render("publicpage/rough", { usermessage: `Welcome, ${req.session.name}!` })
);
router.get("/portalhome", portal.renderPortalHome);
router.get("/api/flights", portal.renderSearch);
router.get("/api/bookings", portal.renderMyBookings);
router.get("/api/profile", portal.renderProfile);
router.get("/api/profile/edit", portal.renderEditProfile);
router.post("/api/profile/update", upload.single("profilepicture"), portal.updateMyProfile);
router.get("/usersettings", portal.renderUserSettings);
router.get("/support", portal.renderSupport);

export default router;