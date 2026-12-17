import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api.js";
import { fmtDate, fmtINR } from "../format.js";

export default function Bookings() {
  const [data, setData] = useState({ upcoming: [], past: [] });
  useEffect(() => { api("/api/bookings").then(setData).catch(() => {}); }, []);

  return (
    <>
      <section className="card">
        <h2>Upcoming Flights</h2>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Booking ID</th><th>Flight</th><th>Route</th><th>Travel Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {!data.upcoming.length && <tr><td colSpan="7">No upcoming flights.</td></tr>}
              {data.upcoming.map((b) => (
                <tr key={b._id}>
                  <td><strong>{b.bookingId}</strong></td>
                  <td>{b.flight.flightNumber}</td>
                  <td>{b.flight.from} - {b.flight.to}</td>
                  <td>{fmtDate(b.flight.departureTime)}</td>
                  <td>{fmtINR(b.amount)}</td>
                  <td><span className="badge badge-confirmed">{b.status}</span></td>
                  <td>
                    <Link to={`/confirmation/${b._id}`} className="table-link">View Ticket</Link>
                    <Link to={`/cancel/${b._id}`} className="table-link danger">Cancel</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Past Flights</h2>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Booking ID</th><th>Flight</th><th>Route</th><th>Travel Date</th><th>Status</th></tr></thead>
            <tbody>
              {!data.past.length && <tr><td colSpan="5">No past flights.</td></tr>}
              {data.past.map((b) => {
                const label = b.status === "Confirmed" ? "Completed" : b.status;
                return (
                  <tr key={b._id}>
                    <td><strong>{b.bookingId}</strong></td>
                    <td>{b.flight.flightNumber}</td>
                    <td>{b.flight.from} - {b.flight.to}</td>
                    <td>{fmtDate(b.flight.departureTime)}</td>
                    <td><span className={`badge badge-${label.toLowerCase()}`}>{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}