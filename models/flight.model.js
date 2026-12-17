// models/flight.model.js
import mongoose from "mongoose";

const flightSchema = new mongoose.Schema({
  flightNumber: { type: String, required: true },
  airline: { type: String, required: true },
  from: { type: String, required: true },       // "Delhi"
  fromCode: String,                              // "DEL"
  to: { type: String, required: true },
  toCode: String,
  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },
  travelClass: { type: String, default: "Economy" },
  seatsAvailable: { type: Number, default: 0 },
  price: { type: Number, required: true },
  cabinBaggageKg: { type: Number, default: 7 },
  checkinBaggageKg: { type: Number, default: 15 },
});

export default mongoose.model("Flight", flightSchema);