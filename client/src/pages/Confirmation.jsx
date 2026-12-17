import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api.js";
import { fmtDate, fmtINR } from "../format.js";

export default function Confirmation() {
  const { id } = useParams();
  const [b, setB] = useState(null);

  useEffect(() => { api(`/api/bookings/${id}`).then((d) => setB(d.booking)).catch(() => {}); }, [id]);
  if (!b) return <p className="loading-state">Loading...</p>;

  return (
    <>
      <section className="card welcome-banner">
        <h2>Booking Confirmed!</h2>
        <p>Your flight booking has been successfully completed.</p>
      </section>
      <section className="card">
        <h2>Booking Information</h2>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Booking ID</th><th>Flight</th><th>Passenger</th><th>Route</th><th>Travel Date</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody><tr>
              <td><strong>{b.bookingId}</strong></td>
              <td>{b.flight.flightNumber}</td>
              <td>{b.passengerName}</td>
              <td>{b.flight.from} - {b.flight.to}</td>
              <td>{fmtDate(b.flight.departureTime)}</td>
              <td>{fmtINR(b.amount)}</td>
              <td><span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
            </tr></tbody>
          </table>
        </div>
      </section>
      <div className="action-row no-print">
        <Link to="/bookings" className="btn">View My Bookings</Link>
        <button type="button" className="btn" onClick={() => window.print()}>Print Ticket</button>
      </div>
    </>
  );
}