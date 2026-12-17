import connectDB from "./config/db.js";
import Flight from "./models/flight.model.js";

await connectDB();
await Flight.deleteMany({});
await Flight.insertMany([
  { flightNumber: "AI202", airline: "Air India", from: "Delhi", fromCode: "DEL", to: "Mumbai", toCode: "BOM",
    departureTime: new Date("2026-12-20T10:30:00+05:30"), arrivalTime: new Date("2026-12-20T12:30:00+05:30"),
    seatsAvailable: 45, price: 4500 },
  { flightNumber: "6E305", airline: "IndiGo", from: "Delhi", fromCode: "DEL", to: "Mumbai", toCode: "BOM",
    departureTime: new Date("2026-12-20T14:00:00+05:30"), arrivalTime: new Date("2026-12-20T16:15:00+05:30"),
    seatsAvailable: 60, price: 5000 },
  { flightNumber: "6E411", airline: "IndiGo", from: "Delhi", fromCode: "DEL", to: "Bangalore", toCode: "BLR",
    departureTime: new Date("2026-12-22T09:00:00+05:30"), arrivalTime: new Date("2026-12-22T11:45:00+05:30"),
    seatsAvailable: 30, price: 6200 },
]);
console.log("Seeded");
process.exit();