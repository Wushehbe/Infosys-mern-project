import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api.js";
import { fmtDate, fmtTime, fmtINR, duration } from "../format.js";

export default function FlightDetails() {
  const { id } = useParams();
  const [f, setF] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/flights/${id}`).then((d) => setF(d.flight)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error-state">{error}</p>;
  if (!f) return <p className="loading-state">Loading...</p>;

  return (
    <>
      <section className="card">
        <h2>{f.airline} · {f.flightNumber}</h2>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Departure</th><th>Arrival</th><th>Duration</th></tr></thead>
            <tbody><tr>
              <td><strong>{f.from} ({f.fromCode})</strong><br />{fmtDate(f.departureTime)}, {fmtTime(f.departureTime)}</td>
              <td><strong>{f.to} ({f.toCode})</strong><br />{fmtDate(f.arrivalTime)}, {fmtTime(f.arrivalTime)}</td>
              <td>{duration(f.departureTime, f.arrivalTime)}</td>
            </tr></tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Flight Information</h2>
        <div className="info-grid">
          <div className="info-box"><span className="label">Airline</span><span className="value">{f.airline}</span></div>
          <div className="info-box"><span className="label">Flight Number</span><span className="value">{f.flightNumber}</span></div>
          <div className="info-box"><span className="label">Travel Class</span><span className="value">{f.travelClass}</span></div>
          <div className="info-box"><span className="label">Available Seats</span><span className="value">{f.seatsAvailable}</span></div>
          <div className="info-box"><span className="label">Ticket Price</span><span className="value">{fmtINR(f.price)}</span></div>
        </div>
      </section>

      <section className="card">
        <h2>Baggage Information</h2>
        <ul className="baggage-list">
          <li>Cabin baggage: {f.cabinBaggageKg} kg</li>
          <li>Check-in baggage: {f.checkinBaggageKg} kg</li>
        </ul>
      </section>

      <div className="action-row">
        {f.seatsAvailable > 0 ? <Link className="btn" to={`/booking/${f._id}`}>Continue to Booking</Link> : <p>This flight is sold out.</p>}
        <Link className="table-link" to="/search">Back to search</Link>
      </div>
    </>
  );
}