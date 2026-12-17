import { useEffect, useState } from "react";
import { adminFetch, fmtDateTime } from "./adminApi";

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function AdminPayments() {
  const [d, setD] = useState(null);
  useEffect(() => { adminFetch("/payments").then(setD).catch(console.error); }, []);
  if (!d) return <p>Loading…</p>;

  return (
    <div>
      <h1>Payments</h1>
      <table>
        <thead><tr><th>Successful</th><th>Pending</th><th>Refunded</th></tr></thead>
        <tbody><tr>
          <td>{inr(d.summary.successful)}</td><td>{inr(d.summary.pending)}</td><td>{inr(d.summary.refunded)}</td>
        </tr></tbody>
      </table>

      <h2>Transactions</h2>
      <table>
        <thead><tr><th>Booking ID</th><th>Passenger</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>{d.transactions.map((t) => (
          <tr key={t._id}>
            <td>{t.bookingId}</td><td>{t.passengerName}</td><td>{inr(t.amount)}</td>
            <td>{t.paymentMethod || "—"}</td>
            <td>{t.status === "Confirmed" ? "Successful" : "Refunded"}</td>
            <td>{fmtDateTime(t.createdAt)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}