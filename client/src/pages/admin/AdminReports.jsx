import { useEffect, useState } from "react";
import { adminFetch } from "./adminApi";

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function AdminReports() {
  const [range, setRange] = useState({ start: "", end: "" });
  const [d, setD] = useState(null);

  const run = () => {
    const q = new URLSearchParams(Object.entries(range).filter(([, v]) => v)).toString();
    adminFetch(`/reports${q ? `?${q}` : ""}`).then(setD).catch(console.error);
  };
  useEffect(run, []);

  return (
    <div>
      <h1>Reports and Analysis</h1>
      <form onSubmit={(e) => { e.preventDefault(); run(); }}>
        <label>From <input type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} /></label>
        <label> To <input type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} /></label>
        <button type="submit">Generate</button>
      </form>

      {d && (
        <>
          <table>
            <thead><tr><th>Revenue</th><th>This month</th><th>Pending</th><th>Refunds</th></tr></thead>
            <tbody><tr>
              <td>{inr(d.totalRevenue)}</td><td>{inr(d.monthlyRevenue)}</td>
              <td>{inr(d.pendingPayments)}</td><td>{inr(d.refunds)}</td>
            </tr></tbody>
          </table>
          <h2>Popular routes</h2>
          <table>
            <thead><tr><th>Route</th><th>Bookings</th><th>Revenue</th></tr></thead>
            <tbody>{d.popularRoutes.map((r) => (
              <tr key={r.route}><td>{r.route}</td><td>{r.bookings}</td><td>{inr(r.revenue)}</td></tr>
            ))}</tbody>
          </table>
        </>
      )}
    </div>
  );
}