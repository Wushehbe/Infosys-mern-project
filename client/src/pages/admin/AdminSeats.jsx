import { useEffect, useState } from "react";
import { adminFetch } from "./adminApi";

export default function AdminSeats() {
  const [flights, setFlights] = useState([]);
  const [id, setId] = useState("");
  const [d, setD] = useState(null);

  useEffect(() => { adminFetch("/flights").then((f) => { setFlights(f); if (f[0]) setId(f[0]._id); }); }, []);
  useEffect(() => { if (id) adminFetch(`/seats/${id}`).then(setD).catch(console.error); }, [id]);

  return (
    <div>
      <h1>Seat Management</h1>
      <select value={id} onChange={(e) => setId(e.target.value)}>
        {flights.map((f) => <option key={f._id} value={f._id}>{f.flightNumber} · {f.from} → {f.to}</option>)}
      </select>

      {d && (
        <>
          <table>
            <thead><tr><th>Total</th><th>Available</th><th>Booked</th></tr></thead>
            <tbody><tr><td>{d.total}</td><td>{d.available}</td><td>{d.booked}</td></tr></tbody>
          </table>
          <h2>Confirmed bookings</h2>
          <table>
            <thead><tr><th>Booking</th><th>Passenger</th><th>Seat preference</th></tr></thead>
            <tbody>{d.bookings.map((b) => (
              <tr key={b._id}><td>{b.bookingId}</td><td>{b.passengerName}</td><td>{b.seatPreference || "—"}</td></tr>
            ))}</tbody>
          </table>
        </>
      )}
    </div>
  );
}