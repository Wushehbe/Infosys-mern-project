import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { api } from "../api.js";
import { fmtDateTime, fmtINR } from "../format.js";

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [error, setError] = useState("");

 useEffect(() => {
  api(`/api/flights?${params}`)
    .then((d) => setFlights(d.flights || []))
    .catch((e) => setError(e.message));
}, [params]);

  function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    Object.keys(data).forEach((k) => !data[k] && delete data[k]);
    setParams(data);
  }

  return (
    <>
      <section className="card">
        <h2>Search Flights</h2>
        <form onSubmit={onSubmit} className="search-grid">
          <div className="form-group"><label htmlFor="from">From</label><input id="from" name="from" defaultValue={params.get("from") || ""} /></div>
          <div className="form-group"><label htmlFor="to">To</label><input id="to" name="to" defaultValue={params.get("to") || ""} /></div>
          <div className="form-group"><label htmlFor="departure">Departure Date</label><input type="date" id="departure" name="departure" defaultValue={params.get("departure") || ""} /></div>
          <div className="form-group"><button type="submit">Search Flights</button></div>
        </form>
      </section>

      <section className="card">
        <h2>Available Flights ({flights.length})</h2>
        {error && <p className="error-state">{error}</p>}
        {flights.length === 0 ? (
          <p>No flights found. Try different cities or another date.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Flight</th><th>Route</th><th>Departs</th><th>Arrives</th><th>Class</th><th>Seats</th><th>Fare</th><th></th></tr></thead>
              <tbody>
                {flights.map((f) => (
                  <tr key={f._id}>
                    <td>{f.airline}<br /><small>{f.flightNumber}</small></td>
                    <td>{f.fromCode} → {f.toCode}</td>
                    <td>{fmtDateTime(f.departureTime)}</td>
                    <td>{fmtDateTime(f.arrivalTime)}</td>
                    <td>{f.travelClass}</td>
                    <td>{f.seatsAvailable}</td>
                    <td>{fmtINR(f.price)}</td>
                    <td><Link className="table-link" to={`/flights/${f._id}`}>Details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}