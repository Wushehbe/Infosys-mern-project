// models/booking.model.js
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "customerdata", required: true },
  flight: { type: mongoose.Schema.Types.ObjectId, ref: "Flight", required: true },
  passengerName: String,
  email: String,
  phone: String,
  age: Number,
  gender: String,
  seatPreference: String,
  paymentMethod: String,
  amount: Number,
  status: { type: String, enum: ["Pending", "Confirmed", "Cancelled"], default: "Pending" },
  cancelReason: String,
  cancelComments: String,
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);