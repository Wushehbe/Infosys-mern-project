import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { adminFetch, fmtDateTime } from "./adminApi";

export default function AdminPassengerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const load = () => adminFetch(`/passengers/${id}`).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  const startEdit = () => {
    const p = data.passenger;
    setForm({ username: p.username, email: p.email, telephone: p.telephone,
      birthdate: p.birthdate || "", address: p.address?.street || "" });
  };

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("profilepicture", file);
    const r = await fetch(`/api/admin/passengers/${id}`, { method: "PUT", body: fd });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) return setError(body.error || "Update failed");
    setForm(null); setFile(null); setError(""); load();
  };

  if (!data) return <p>{error || "Loading…"}</p>;
  const { passenger: p, bookings } = data;
  const a = p.address || {};
  const fullAddress = [a.street, a.city, a.state, a.postalCode, a.country].filter(Boolean).join(", ");

  return (
    <div>
      <Link to="/admin/passengers">← Back</Link>
      {p.profilepicture
        ? <img src={`/uploads/${p.profilepicture}`} alt={p.username} width={120} height={120} style={{ borderRadius: "50%", objectFit: "cover" }} />
        : <div style={{ width: 120, height: 120, borderRadius: "50%", background: "#e2e8f0", display: "grid", placeItems: "center", fontSize: 40 }}>{p.username[0]?.toUpperCase()}</div>}
      <h2>{p.username}</h2>

      {form ? (
        <form onSubmit={save}>
          {["username", "email", "telephone", "address"].map((k) => (
            <input key={k} placeholder={k} value={form[k]} required
              onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          ))}
          <input type="datetime-local" value={form.birthdate} required
            onChange={(e) => setForm({ ...form, birthdate: e.target.value })} />
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          <button type="submit">Save</button>
          <button type="button" onClick={() => setForm(null)}>Cancel</button>
        </form>
      ) : (
        <>
          <dl>
            <dt>ID</dt><dd>{p._id}</dd>
            <dt>Email</dt><dd>{p.email}</dd>
            <dt>Telephone</dt><dd>{p.telephone}</dd>
            <dt>Birthdate</dt><dd>{p.birthdate}</dd>
            <dt>Address</dt><dd>{fullAddress || "—"}</dd>
          </dl>
          <button onClick={startEdit}>Edit</button>
        </>
      )}
      {error && <p>{error}</p>}

      <h3>Bookings</h3>
      <table>
        <thead><tr><th>ID</th><th>Flight</th><th>Departure</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>{bookings.map((b) => (
          <tr key={b._id}><td>{b.bookingId}</td>
            <td>{b.flight?.flightNumber} {b.flight?.from}→{b.flight?.to}</td>
            <td>{b.flight && fmtDateTime(b.flight.departureTime)}</td>
            <td>₹{b.amount}</td><td>{b.status}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}