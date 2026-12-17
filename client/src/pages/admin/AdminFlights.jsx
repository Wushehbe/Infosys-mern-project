import { useEffect, useState } from "react";

const empty = { flightNumber: "", from: "", to: "", departureDate: "", price: "", seatsAvailable: "" };

export default function AdminFlights() {
  const [flights, setFlights] = useState([]);
  const [form, setForm] = useState(null); // null = hidden, object = add/edit
  const [error, setError] = useState("");

  const load = async () => {
    const r = await fetch("/api/admin/flights");
    if (r.ok) setFlights(await r.json());
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    const editing = !!form._id;
    const r = await fetch(editing ? `/api/admin/flights/${form._id}` : "/api/admin/flights", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!r.ok) return setError((await r.json()).error);
    setError(""); setForm(null); load();
  };

  const remove = async (id) => {
    if (!confirm("Delete this flight?")) return;
    const r = await fetch(`/api/admin/flights/${id}`, { method: "DELETE" });
    if (!r.ok) return alert((await r.json()).error);
    load();
  };

  return (
    <div>
      <h2>Flights</h2>
      <button onClick={() => setForm(empty)}>Add flight</button>
      <table>
        <thead><tr><th>No.</th><th>Route</th><th>Date</th><th>Price</th><th>Seats</th><th></th></tr></thead>
        <tbody>
          {flights.map((f) => (
            <tr key={f._id}>
              <td>{f.flightNumber}</td>
              <td>{f.from} → {f.to}</td>
              <td>{new Date(f.departureDate).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td>₹{f.price}</td>
              <td>{f.seatsAvailable}</td>
              <td>
                <button onClick={() => setForm({ ...f, departureDate: f.departureDate?.slice(0, 10) })}>Edit</button>
                <button onClick={() => remove(f._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {form && (
        <form onSubmit={save}>
          {Object.keys(empty).map((k) => (
            <input key={k} placeholder={k} value={form[k] ?? ""}
              type={k === "departureDate" ? "date" : ["price", "seatsAvailable"].includes(k) ? "number" : "text"}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })} required />
          ))}
          <button type="submit">{form._id ? "Update" : "Create"}</button>
          <button type="button" onClick={() => setForm(null)}>Cancel</button>
          {error && <p>{error}</p>}
        </form>
      )}
    </div>
  );
}