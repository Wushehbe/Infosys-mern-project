import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../api.js";
import { fmtDateTime, fmtINR } from "../format.js";

export default function Booking() {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [me, setMe] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    api(`/api/flights/${flightId}`).then((d) => setFlight(d.flight)).catch((e) => setMessage(e.message));
    api("/api/profile").then((d) => setMe(d.customer)).catch(() => {});
  }, [flightId]);

  async function onSubmit(e) {
    e.preventDefault();
    setMessage("");
    try {
      const body = { flightId, ...Object.fromEntries(new FormData(e.target)) };
      const d = await api("/api/bookings", { method: "POST", body });
      navigate(`/payment/${d.booking._id}`);
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!flight) return <p className="loading-state">{message || "Loading..."}</p>;

  return (
    <section className="card">
      <h2>Passenger Details</h2>
      <p>
        <strong>{flight.flightNumber}</strong> — {flight.from} to {flight.to} | {fmtDateTime(flight.departureTime)} | {fmtINR(flight.price)}
      </p>
      {message && <p className="error-state">{message}</p>}
      <form onSubmit={onSubmit} className="search-grid" key={me.email}>
        <div className="form-group"><label htmlFor="name">Full Name</label><input id="name" name="name" defaultValue={me.name || ""} required /></div>
        <div className="form-group"><label htmlFor="email">Email</label><input type="email" id="email" name="email" defaultValue={me.email || ""} required /></div>
        <div className="form-group"><label htmlFor="phone">Phone Number</label><input type="tel" id="phone" name="phone" defaultValue={me.phone || ""} required /></div>
        <div className="form-group"><label htmlFor="age">Age</label><input type="number" id="age" name="age" min="1" required /></div>
        <div className="form-group"><label htmlFor="gender">Gender</label><select id="gender" name="gender"><option>Male</option><option>Female</option><option>Other</option></select></div>
        <div className="form-group"><label htmlFor="seat">Preferred Seat</label><select id="seat" name="seat"><option>Window</option><option>Aisle</option><option>Middle</option><option>No Preference</option></select></div>
        <div className="form-group"><button type="submit">Continue to Payment</button></div>
      </form>
    </section>
  );
}