import { useEffect, useState } from "react";
import { adminFetch, fmtDateTime } from "./adminApi";

export default function AdminSchedule() {
  const [flights, setFlights] = useState([]);
  const load = () => adminFetch("/flights").then(setFlights);
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    await adminFetch(`/flights/${id}/status`, { method: "PATCH", body: { status } });
    load();
  };

  return (
    <div>
      <h1>Schedule</h1>
      <table>
        <thead><tr><th>Flight</th><th>Route</th><th>Departure</th><th>Arrival</th><th>Status</th></tr></thead>
        <tbody>{flights.map((f) => (
          <tr key={f._id}>
            <td>{f.flightNumber}</td><td>{f.from} → {f.to}</td>
            <td>{fmtDateTime(f.departureTime)}</td><td>{fmtDateTime(f.arrivalTime)}</td>
            <td>
              <select value={f.status || "Scheduled"} onChange={(e) => setStatus(f._id, e.target.value)}>
                {["Scheduled", "On Time", "Delayed", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}