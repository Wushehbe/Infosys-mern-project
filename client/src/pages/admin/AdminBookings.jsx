import { useEffect, useState } from "react";
import { adminFetch, fmtDateTime } from "./adminApi";

const inr = (n) => "₹" + Number(n ?? 0).toLocaleString("en-IN");

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    adminFetch(`/bookings${status ? `?status=${status}` : ""}`)
      .then(setBookings)
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, [status]);

  const cancel = async (id) => {
    if (!confirm("Cancel this booking?")) return;
    try {
      await adminFetch(`/bookings/${id}/cancel`, { method: "PATCH", body: {} });
      load();
    } catch (e) { alert(e.message); }
  };

  const remove = async (id) => {
    if (!confirm("Permanently delete this booking?")) return;
    try {
      await adminFetch(`/bookings/${id}`, { method: "DELETE" });
      load();
    } catch (e) { alert(e.message); }
  };

  const q = search.trim().toLowerCase();
  const shown = q
    ? bookings.filter((b) =>
        b.bookingId?.toLowerCase().includes(q) ||
        b.passengerName?.toLowerCase().includes(q))
    : bookings;

  return (
    <div>
      <h1>Booking Management</h1>

      <div style={{ display: "flex", gap: 12, margin: "12px 0" }}>
        <input type="search" placeholder="Booking ID or passenger name"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option>Pending</option>
          <option>Confirmed</option>
          <option>Cancelled</option>
        </select>
      </div>

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Booking ID</th><th>Passenger</th><th>Flight</th>
            <th>Route</th><th>Departure</th><th>Amount</th><th>Status</th><th></th>
          </tr>
        </thead>
        <tbody>
          {shown.map((b) => (
            <tr key={b._id}>
              <td>{b.bookingId}</td>
              <td>{b.passengerName}<br /><small>{b.customer?.email}</small></td>
              <td>{b.flight?.flightNumber}</td>
              <td>{b.flight?.from} → {b.flight?.to}</td>
              <td>{b.flight && fmtDateTime(b.flight.departureTime)}</td>
              <td>{inr(b.amount)}</td>
              <td>{b.status}</td>
              <td>
                {b.status === "Confirmed" && <button onClick={() => cancel(b._id)}>Cancel</button>}
                <button onClick={() => remove(b._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && <p>No bookings found.</p>}
    </div>
  );
}