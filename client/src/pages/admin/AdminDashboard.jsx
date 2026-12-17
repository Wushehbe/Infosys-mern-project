import { useEffect, useState } from "react";
import { adminFetch, fmtDateTime } from "./adminApi";

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/stats").then(setS).catch((e) => setError(e.message));
  }, []);

  if (error) return <p style={{ color: "#dc2626" }}>{error}</p>;
  if (!s) return <p>Loading…</p>;

  return (
    <div>
      <h1>Dashboard</h1>
      <table>
        <thead>
          <tr><th>Flights</th><th>Passengers</th><th>Bookings</th><th>Revenue</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>{s.totalFlights}</td>
            <td>{s.totalPassengers}</td>
            <td>{s.totalBookings}</td>
            <td>₹{s.totalRevenue.toLocaleString("en-IN")}</td>
          </tr>
        </tbody>
      </table>

      <h2>Recent bookings</h2>
      <table>
        <thead>
          <tr><th>ID</th><th>Passenger</th><th>Flight</th><th>Status</th></tr>
        </thead>
        <tbody>
          {s.recentBookings.map((b) => (
            <tr key={b._id}>
              <td>{b.bookingId}</td>
              <td>{b.passengerName}</td>
              <td>{b.flight?.flightNumber} {b.flight?.from}→{b.flight?.to}</td>
              <td>{b.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Upcoming flights</h2>
      <table>
        <thead>
          <tr><th>Flight</th><th>Route</th><th>Departure</th><th>Seats left</th></tr>
        </thead>
        <tbody>
          {s.upcomingFlights.map((f) => (
            <tr key={f._id}>
              <td>{f.flightNumber}</td>
              <td>{f.from}→{f.to}</td>
              <td>{fmtDateTime(f.departureTime)}</td>
              <td>{f.seatsAvailable}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}