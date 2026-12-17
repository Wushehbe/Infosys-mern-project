import mongoose from "mongoose";
const { Schema, model } = mongoose;

export const Aircraft = model("Aircraft", new Schema({
  aircraftId: { type: String, required: true, unique: true },
  model: { type: String, required: true },
  manufacturer: String,
  capacity: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["Available", "In Service", "Under Maintenance"], default: "Available" },
}, { timestamps: true }));

export const Airport = model("Airport", new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true },
  city: { type: String, required: true },
  country: { type: String, required: true },
}, { timestamps: true }));

export const Route = model("Route", new Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  distanceKm: { type: Number, required: true, min: 1 },
}, { timestamps: true }));

export const Notification = model("Notification", new Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  recipient: { type: String, enum: ["All Passengers", "All Admins"], default: "All Passengers" },
  status: { type: String, default: "Sent" },
}, { timestamps: true }));