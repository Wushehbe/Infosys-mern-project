import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import { fmtDate } from "../format.js";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api("/api/bookings").then((d) => setRecent([...d.upcoming, ...d.past].slice(0, 5))).catch(() => {});
  }, []);

  function onSearch(e) {
    e.preventDefault();
    const q = new URLSearchParams(Object.fromEntries(new FormData(e.target)));
    navigate(`/search?${q}`);
  }

  return (
    <>
      <section className="card welcome-banner">
        <h2>Welcome, {user?.name || "Passenger"}!</h2>
        <p>Book your flights and manage your travel with us.</p>
      </section>

      <section className="card">
        <h2>Quick Flight Search</h2>
        <form onSubmit={onSearch} className="form-grid">
          <div className="form-group"><label htmlFor="from">From</label><input id="from" name="from" placeholder="Departure city" required /></div>
          <div className="form-group"><label htmlFor="to">To</label><input id="to" name="to" placeholder="Destination city" required /></div>
          <div className="form-group"><label htmlFor="departure">Departure Date</label><input type="date" id="departure" name="departure" required /></div>
          <div className="form-group"><label htmlFor="passengers">Passengers</label><input type="number" id="passengers" name="passengers" min="1" max="9" defaultValue="1" /></div>
          <div className="form-group"><button type="submit">Search Flights</button></div>
        </form>
      </section>

      <section className="card">
        <h2>My Recent Bookings</h2>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Booking ID</th><th>Flight</th><th>Route</th><th>Travel Date</th><th>Status</th></tr></thead>
            <tbody>
              {!recent.length && <tr><td colSpan="5">No bookings yet. Search for a flight to get started.</td></tr>}
              {recent.map((b) => (
                <tr key={b._id}>
                  <td><strong>{b.bookingId}</strong></td>
                  <td>{b.flight.flightNumber}</td>
                  <td>{b.flight.from} - {b.flight.to}</td>
                  <td>{fmtDate(b.flight.departureTime)}</td>
                  <td><span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}