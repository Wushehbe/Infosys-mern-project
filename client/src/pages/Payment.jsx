import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../api.js";
import { fmtINR } from "../format.js";

export default function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/bookings/${id}`).then((d) => setBooking(d.booking)).catch((e) => setError(e.message));
  }, [id]);

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await api(`/api/payment/${id}`, { method: "POST", body: { payment: e.target.payment.value } });
      navigate(`/confirmation/${id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!booking) return <p className="loading-state">{error || "Loading..."}</p>;

  return (
    <section className="card">
      <h2>Payment</h2>
      <p>
        <strong>{booking.flight.flightNumber}</strong> — {booking.flight.from} to {booking.flight.to} | Passenger: {booking.passengerName} | Amount: <strong>{fmtINR(booking.amount)}</strong>
      </p>
      {error && <p className="error-state">{error}</p>}
      <form onSubmit={onSubmit} className="search-grid">
        <div className="form-group">
          <label htmlFor="payment">Payment Method</label>
          <select id="payment" name="payment" required><option>UPI</option><option>Credit Card</option><option>Debit Card</option><option>Net Banking</option></select>
        </div>
        <div className="form-group"><button type="submit">Pay {fmtINR(booking.amount)}</button></div>
      </form>
    </section>
  );
}