import { Router } from "express";
import mongoose from "mongoose";
import Flight from "../models/flight.model.js";
import Booking from "../models/booking.model.js";
import Customer from "../models/customer.models.js";

const router = Router();
const badId = (id) => !mongoose.isValidObjectId(id);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((err) => {
    console.error(err);
    res.status(500).json({ error: err.message });
  });

const needLogin = (req, res, next) =>
  req.session?.userId ? next() : res.status(401).json({ error: "Not logged in" });

const toProfile = (c) => ({
  name: c.username,
  email: c.email,
  phone: c.telephone || "",
  birthdate: c.birthdate ? new Date(c.birthdate).toISOString().slice(0, 10) : "",
  gender: c.gender || "",
  address: c.address?.street || "",
});

// ---------- Auth ----------
router.post("/login", wrap(async (req, res) => {
  console.log("LOGIN HIT", req.headers["content-type"], req.body);
  // ...rest unchanged
  const { email: rawEmail = "", password: rawPassword = "" } = req.body ?? {};
  const email = String(rawEmail).trim().toLowerCase();
  const password = String(rawPassword);
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  // ...rest unchanged


  const user = await Customer.findOne({ email });
  if (!user) return res.status(404).json({ error: "Account doesn't exist. Please register first." });
  if (user.password !== password) return res.status(401).json({ error: "Wrong password" });

  req.session.userId = user._id;
  req.session.email = user.email;
  req.session.name = user.username;
  req.session.save(() => res.json({ name: user.username, email: user.email }));
}));


router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ ok: true });
  });
});

router.get("/me", needLogin, (req, res) =>
  res.json({ name: req.session.name, email: req.session.email })
);

// ---------- Flights ----------
router.get("/flights", needLogin, wrap(async (req, res) => {
  const { from, to, departure, travelClass } = req.query;
  const q = {};
  if (from) q.from = new RegExp(`^${esc(from.trim())}$`, "i");
  if (to) q.to = new RegExp(`^${esc(to.trim())}$`, "i");
  if (travelClass) q.travelClass = travelClass;
  if (departure) {
    const start = new Date(`${departure}T00:00:00+05:30`);
    q.departureTime = { $gte: start, $lt: new Date(start.getTime() + 86400000) };
  } else {
    q.departureTime = { $gte: new Date() };
  }
  const flights = await Flight.find(q).sort({ departureTime: 1 });
  res.json({ flights });
}));

router.get("/flights/:id", needLogin, wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(404).json({ error: "Flight not found" });
  const flight = await Flight.findById(req.params.id).lean();
  if (!flight) return res.status(404).json({ error: "Flight not found" });
  res.json({ flight });
}));

// ---------- Bookings ----------
router.get("/bookings", needLogin, wrap(async (req, res) => {
  const all = await Booking.find({ customer: req.session.userId, status: { $ne: "Pending" } })
    .populate("flight").sort({ createdAt: -1 });
  const valid = all.filter((b) => b.flight);
  const now = new Date();
  const upcoming = valid.filter((b) => b.status === "Confirmed" && b.flight.departureTime >= now);
  const past = valid.filter((b) => !upcoming.includes(b));
  res.json({ upcoming, past });
}));

router.post("/bookings", needLogin, wrap(async (req, res) => {
  const { flightId, name, email, phone, age, gender, seat } = req.body;
  if (badId(flightId)) return res.status(400).json({ error: "Invalid flight" });
  const flight = await Flight.findById(flightId);
  if (!flight || flight.seatsAvailable < 1) return res.status(400).json({ error: "No seats available" });

  const booking = await Booking.create({
    bookingId: "BK" + Date.now().toString().slice(-6),
    customer: req.session.userId,
    flight: flight._id,
    passengerName: name, email, phone, age, gender,
    seatPreference: seat,
    amount: flight.price,
  });
  res.status(201).json({ booking });
}));

router.get("/bookings/:id", needLogin, wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(404).json({ error: "Booking not found" });
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId }).populate("flight");
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json({ booking });
}));

router.post("/payment/:id", needLogin, wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(404).json({ error: "Booking not found" });
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId });
  if (!booking || booking.status !== "Pending") return res.status(400).json({ error: "Booking can't be paid" });

  const seat = await Flight.findOneAndUpdate(
    { _id: booking.flight, seatsAvailable: { $gt: 0 } },
    { $inc: { seatsAvailable: -1 } }
  );
  if (!seat) return res.status(400).json({ error: "Flight is full" });

  booking.paymentMethod = req.body.payment;
  booking.status = "Confirmed";
  await booking.save();
  res.json({ booking });
}));



router.post("/cancellation/:id", needLogin, wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(404).json({ error: "Booking not found" });
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId });
  if (!booking || booking.status !== "Confirmed") return res.status(400).json({ error: "Booking can't be cancelled" });

  booking.status = "Cancelled";
  booking.cancelReason = req.body.reason;
  booking.cancelComments = req.body.comments;
  await booking.save();
  await Flight.findByIdAndUpdate(booking.flight, { $inc: { seatsAvailable: 1 } });
  res.json({ booking });
}));

// ---------- Profile ----------
router.get("/profile", needLogin, wrap(async (req, res) => {
  const c = await Customer.findById(req.session.userId).select("-password").lean();
  if (!c) return res.status(404).json({ error: "Profile not found" });
  res.json({ customer: toProfile(c) });
}));

router.put("/profile", needLogin, wrap(async (req, res) => {
  const { name, email, phone, birthdate, gender, address } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();

  const taken = await Customer.findOne({ email: cleanEmail, _id: { $ne: req.session.userId } });
  if (taken) return res.status(400).json({ error: "That email is already in use." });

  const update = {
    username: String(name || "").trim(),
    email: cleanEmail,
    telephone: phone,
    gender,
    "address.street": address || "",
  };
  if (birthdate) update.birthdate = birthdate;

  try {
    const c = await Customer.findByIdAndUpdate(req.session.userId, update, { new: true, runValidators: true }).select("-password").lean();
    req.session.name = c.username;
    req.session.email = c.email;
    res.json({ customer: toProfile(c) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}));

export default router;