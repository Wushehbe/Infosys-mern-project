import { Router } from "express";
import mongoose from "mongoose";
import fs from "fs";
import nodePath from "path";
import Flight from "../models/flight.model.js";
import Booking from "../models/booking.model.js";
import Customer from "../models/customer.models.js";
import upload from "../middleware/upload.middleware.js";
import requireAdmin from "../middleware/requireAdmin.js";
import { Aircraft, Airport, Route as FlightRoute, Notification } from "../models/admin.models.js";

const router = Router();
router.use(requireAdmin);

function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ error: "Invalid id" });
  next();
}

/* ---------- Generic CRUD factory ---------- */
function crud(p, Model, sort = { createdAt: -1 }) {
  router.get(p, async (req, res) => res.json(await Model.find().sort(sort).lean()));
  router.post(p, async (req, res) => {
    try { res.status(201).json(await Model.create(req.body)); }
    catch (e) { res.status(400).json({ error: e.message }); }
  });
  router.put(`${p}/:id`, validId, async (req, res) => {
    try {
      const { _id, __v, ...data } = req.body;
      const doc = await Model.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ error: "Not found" });
      res.json(doc);
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  router.delete(`${p}/:id`, validId, async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  });
}
crud("/aircraft", Aircraft);
crud("/airports", Airport, { code: 1 });
crud("/routes", FlightRoute);
crud("/notifications", Notification);

/* ---------- Dashboard ---------- */
router.get("/stats", async (req, res) => {
  const [totalFlights, totalPassengers, totalBookings, revenueAgg, recent, upcoming] =
    await Promise.all([
      Flight.countDocuments(),
      Customer.countDocuments(),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { status: "Confirmed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Booking.find().sort({ createdAt: -1 }).limit(5)
        .populate("flight", "flightNumber from to").lean(),
      Flight.find({ departureTime: { $gte: new Date() } })
        .sort({ departureTime: 1 }).limit(5).lean(),
    ]);
  res.json({
    totalFlights,
    totalPassengers,
    totalBookings,
    totalRevenue: revenueAgg[0]?.total || 0,
    recentBookings: recent,
    upcomingFlights: upcoming,
  });
});

/* ---------- Passengers ---------- */
router.get("/passengers", async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 100);
  const [docs, totalDocs] = await Promise.all([
    Customer.find().select("-password").sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit).lean(),
    Customer.countDocuments(),
  ]);
  res.json({ docs, page, totalDocs, totalPages: Math.max(Math.ceil(totalDocs / limit), 1) });
});

router.get("/passengers/:id", validId, async (req, res) => {
  const p = await Customer.findById(req.params.id).select("-password").lean();
  if (!p) return res.status(404).json({ error: "Not found" });
  const bookings = await Booking.find({ customer: req.params.id })
    .populate("flight", "flightNumber from to departureTime")
    .sort({ createdAt: -1 }).lean();
  res.json({ passenger: p, bookings });
});

router.put("/passengers/:id", validId, upload.single("profilepicture"), async (req, res) => {
  try {
    const existing = await Customer.findById(req.params.id);
    if (!existing) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).json({ error: "Not found" });
    }
    const { username, email, telephone, birthdate, address } = req.body;
    const update = {
      username, telephone, birthdate,
      email: email?.trim().toLowerCase(),
      "address.street": address || "",
    };
    if (req.file) update.profilepicture = req.file.filename;

    const p = await Customer.findByIdAndUpdate(req.params.id, update,
      { new: true, runValidators: true }).select("-password");

    if (req.file && existing.profilepicture)
      fs.unlink(nodePath.join("uploads", existing.profilepicture), () => {});
    res.json(p);
  } catch (e) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(400).json({ error: e.message });
  }
});

router.delete("/passengers/:id", validId, async (req, res) => {
  const active = await Booking.countDocuments({ customer: req.params.id, status: "Confirmed" });
  if (active) return res.status(409).json({ error: `${active} confirmed booking(s) exist. Cancel them first.` });
  const p = await Customer.findByIdAndDelete(req.params.id);
  if (p?.profilepicture) fs.unlink(nodePath.join("uploads", p.profilepicture), () => {});
  res.json({ ok: true });
});

/* ---------- Flights ---------- */
router.get("/flights", async (req, res) => {
  res.json(await Flight.find().sort({ departureTime: 1 }).lean());
});
router.get("/flights/:id", validId, async (req, res) => {
  const f = await Flight.findById(req.params.id).lean();
  if (!f) return res.status(404).json({ error: "Not found" });
  res.json(f);
});
router.post("/flights", async (req, res) => {
  try { res.status(201).json(await Flight.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
router.put("/flights/:id", validId, async (req, res) => {
  try {
    const { _id, __v, ...data } = req.body;
    const f = await Flight.findByIdAndUpdate(req.params.id, data,
      { new: true, runValidators: true });
    if (!f) return res.status(404).json({ error: "Not found" });
    res.json(f);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
router.delete("/flights/:id", validId, async (req, res) => {
  const active = await Booking.countDocuments({ flight: req.params.id, status: "Confirmed" });
  if (active) return res.status(409).json({ error: `${active} active bookings exist` });
  await Flight.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
router.patch("/flights/:id/status", validId, async (req, res) => {
  const { status } = req.body;
  if (!["Scheduled", "On Time", "Delayed", "Cancelled"].includes(status))
    return res.status(400).json({ error: "Invalid status" });
  const f = await Flight.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!f) return res.status(404).json({ error: "Not found" });
  res.json(f);
});

/* ---------- Bookings ---------- */
router.get("/bookings", async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  res.json(
    await Booking.find(filter)
      .populate("flight", "flightNumber from to departureTime")
      .populate("customer", "username email")
      .sort({ createdAt: -1 }).lean()
  );
});
router.get("/bookings/:id", validId, async (req, res) => {
  const b = await Booking.findById(req.params.id)
    .populate("flight").populate("customer", "username email").lean();
  if (!b) return res.status(404).json({ error: "Not found" });
  res.json(b);
});
router.patch("/bookings/:id/cancel", validId, async (req, res) => {
  const b = await Booking.findById(req.params.id);
  if (!b) return res.status(404).json({ error: "Not found" });
  if (b.status === "Cancelled") return res.json(b);
  const wasConfirmed = b.status === "Confirmed";
  b.status = "Cancelled";
  b.cancelReason = req.body?.reason || "Cancelled by admin";
  await b.save();
  if (wasConfirmed)
    await Flight.updateOne({ _id: b.flight }, { $inc: { seatsAvailable: 1 } });
  res.json(b);
});
router.delete("/bookings/:id", validId, async (req, res) => {
  const b = await Booking.findByIdAndDelete(req.params.id);
  if (b?.status === "Confirmed")
    await Flight.updateOne({ _id: b.flight }, { $inc: { seatsAvailable: 1 } });
  res.json({ ok: true });
});

/* ---------- Payments ---------- */
router.get("/payments", async (req, res) => {
  const sums = await Booking.aggregate([
    { $group: { _id: "$status", total: { $sum: "$amount" } } },
  ]);
  const by = Object.fromEntries(sums.map((s) => [s._id, s.total]));
  const transactions = await Booking.find({ status: { $ne: "Pending" } })
    .select("bookingId passengerName amount paymentMethod status createdAt")
    .sort({ createdAt: -1 }).limit(100).lean();
  res.json({
    summary: {
      successful: by.Confirmed || 0,
      pending: by.Pending || 0,
      refunded: by.Cancelled || 0,
      total: (by.Confirmed || 0) + (by.Pending || 0),
    },
    transactions,
  });
});

/* ---------- Seats ---------- */
router.get("/seats/:id", validId, async (req, res) => {
  const flight = await Flight.findById(req.params.id).lean();
  if (!flight) return res.status(404).json({ error: "Not found" });
  const bookings = await Booking.find({ flight: req.params.id, status: "Confirmed" })
    .select("bookingId passengerName seatPreference").lean();
  res.json({
    flight,
    available: flight.seatsAvailable,
    booked: bookings.length,
    total: flight.seatsAvailable + bookings.length,
    bookings,
  });
});

/* ---------- Reports ---------- */
router.get("/reports", async (req, res) => {
  const range = {};
  if (req.query.start) range.$gte = new Date(`${req.query.start}T00:00:00+05:30`);
  if (req.query.end) range.$lt = new Date(new Date(`${req.query.end}T00:00:00+05:30`).getTime() + 86400000);
  const match = Object.keys(range).length ? { createdAt: range } : {};

  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);

  const [sums, monthly, routes] = await Promise.all([
    Booking.aggregate([{ $match: match }, { $group: { _id: "$status", total: { $sum: "$amount" } } }]),
    Booking.aggregate([
      { $match: { status: "Confirmed", createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Booking.aggregate([
      { $match: { ...match, status: "Confirmed" } },
      { $lookup: { from: "flights", localField: "flight", foreignField: "_id", as: "f" } },
      { $unwind: "$f" },
      { $group: { _id: { from: "$f.from", to: "$f.to" }, bookings: { $sum: 1 }, revenue: { $sum: "$amount" } } },
      { $sort: { bookings: -1 } },
      { $limit: 10 },
    ]),
  ]);
  const by = Object.fromEntries(sums.map((s) => [s._id, s.total]));
  res.json({
    totalRevenue: by.Confirmed || 0,
    monthlyRevenue: monthly[0]?.total || 0,
    pendingPayments: by.Pending || 0,
    refunds: by.Cancelled || 0,
    popularRoutes: routes.map((r) => ({ route: `${r._id.from} → ${r._id.to}`, bookings: r.bookings, revenue: r.revenue })),
  });
});

export default router;