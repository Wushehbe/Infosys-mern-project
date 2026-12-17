import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api } from "../api.js";
import { fmtDate, fmtINR } from "../format.js";

export default function Cancel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [b, setB] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api(`/api/bookings/${id}`).then((d) => setB(d.booking)).catch((e) => setError(e.message)); }, [id]);

  async function onSubmit(e) {
    e.preventDefault();
    if (!confirm(`Cancel booking ${b.bookingId}? This cannot be undone.`)) return;
    try {
      const body = Object.fromEntries(new FormData(e.target));
      await api(`/api/cancellation/${id}`, { method: "POST", body });
      navigate("/bookings");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!b) return <p className="loading-state">{error || "Loading..."}</p>;

  return (
    <>
      <section className="card">
        <h2>Booking Details</h2>
        <div className="info-grid">
          <div className="info-box"><span className="label">Booking ID</span><span className="value">{b.bookingId}</span></div>
          <div className="info-box"><span className="label">Flight Number</span><span className="value">{b.flight.flightNumber}</span></div>
          <div className="info-box"><span className="label">Route</span><span className="value">{b.flight.from} - {b.flight.to}</span></div>
          <div className="info-box"><span className="label">Travel Date</span><span className="value">{fmtDate(b.flight.departureTime)}</span></div>
          <div className="info-box"><span className="label">Ticket Amount</span><span className="value">{fmtINR(b.amount)}</span></div>
          <div className="info-box"><span className="label">Status</span><span className="value">{b.status}</span></div>
        </div>
      </section>

      <section className="card">
        <h2>Cancellation Details</h2>
        {error && <p className="error-state">{error}</p>}
        {b.status !== "Confirmed" ? (
          <>
            <p>This booking is <strong>{b.status}</strong> and can't be cancelled.</p>
            <Link to="/bookings" className="btn">Back to My Bookings</Link>
          </>
        ) : (
          <form onSubmit={onSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="reason">Reason for Cancellation</label>
              <select id="reason" name="reason" required><option>Change in Travel Plans</option><option>Personal Reasons</option><option>Flight Change</option><option>Other</option></select>
            </div>
            <div className="form-group"><label htmlFor="comments">Additional Comments</label><textarea id="comments" name="comments" rows="4" /></div>
            <div className="action-row">
              <button type="submit" className="btn-danger">Submit Cancellation</button>
              <Link to="/bookings" className="table-link">Keep my booking</Link>
            </div>
          </form>
        )}
      </section>
    </>
  );
}