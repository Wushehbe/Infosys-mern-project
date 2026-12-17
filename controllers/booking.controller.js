// controllers/booking.controller.js
import Flight from "../models/flight.model.js";
import Booking from "../models/booking.model.js";
import mongoose from "mongoose";
import Customer from "../models/customer.models.js";

const badId = (id) => !mongoose.isValidObjectId(id);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
const fmtINR = (n) => "₹" + Number(n).toLocaleString("en-IN");

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchFlights = async (req, res) => {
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
  res.render("publicpage/searchflights", { flights, query: req.query });
};

export const flightDetails = async (req, res) => {
  if (badId(req.params.id)) return res.status(404).send("Flight not found");
  const flight = await Flight.findById(req.params.id).lean();
  if (!flight) return res.status(404).send("Flight not found");
  res.render("publicpage/flightdetails", { flight });
};

export const bookingForm = async (req, res) => {
  if (badId(req.params.flightId)) return res.status(404).send("Flight not found");
  const flight = await Flight.findById(req.params.flightId).lean();
  if (!flight) return res.status(404).send("Flight not found");
  const customer = await Customer.findById(req.session.userId).select("-password").lean();
  res.render("publicpage/booking", { flight, customer });
};

export const myBookings = async (req, res) => {
  const all = await Booking.find({ customer: req.session.userId, status: { $ne: "Pending" } })
    .populate("flight").sort({ createdAt: -1 });
  const valid = all.filter((b) => b.flight);
  const now = new Date();
  const upcoming = valid.filter((b) => b.status === "Confirmed" && b.flight.departureTime >= now);
  const past = valid.filter((b) => !upcoming.includes(b));
  res.render("publicpage/mybookings", { upcoming, past, fmtDate, fmtINR });
};

export const createBooking = async (req, res) => {
  const flight = await Flight.findById(req.params.flightId);
  if (!flight || flight.seatsAvailable < 1) return res.status(400).send("No seats available");
  const { name, email, phone, age, gender, seat } = req.body;
  const booking = await Booking.create({
    bookingId: "BK" + Date.now().toString().slice(-6),
    customer: req.session.userId,
    flight: flight._id,
    passengerName: name, email, phone, age, gender,
    seatPreference: seat,
    amount: flight.price,
  });
  res.redirect(`/api/bookings/${booking._id}/pay`);
};

export const paymentPage = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId }).populate("flight");
  if (!booking) return res.status(404).send("Booking not found");
  res.render("publicpage/payment", { booking });
};

export const payBooking = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId });
  if (!booking || booking.status !== "Pending") return res.redirect("/api/bookings");
  const seat = await Flight.findOneAndUpdate(
    { _id: booking.flight, seatsAvailable: { $gt: 0 } },
    { $inc: { seatsAvailable: -1 } }
  );
  if (!seat) return res.status(400).send("Flight is full");
  booking.paymentMethod = req.body.payment;
  booking.status = "Confirmed";
  await booking.save();
  res.redirect(`/api/bookings/${booking._id}`);
};

export const confirmationPage = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId }).populate("flight");
  if (!booking) return res.status(404).send("Booking not found");
  res.render("publicpage/bookingconfirmation", { booking });
};



export const cancelPage = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId }).populate("flight");
  if (!booking) return res.status(404).send("Booking not found");
  res.render("publicpage/cancellation", { booking });
};

export const cancelBooking = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.session.userId });
  if (!booking || booking.status !== "Confirmed") return res.redirect("/api/bookings");
  booking.status = "Cancelled";
  booking.cancelReason = req.body.reason;
  booking.cancelComments = req.body.comments;
  await booking.save();
  await Flight.findByIdAndUpdate(booking.flight, { $inc: { seatsAvailable: 1 } });
  res.redirect("/api/bookings");
};