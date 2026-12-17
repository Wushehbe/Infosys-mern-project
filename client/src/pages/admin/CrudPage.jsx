import { useEffect, useState } from "react";
import { adminFetch } from "./adminApi";

export default function CrudPage({ title, endpoint, fields, columns, noEdit = false }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    adminFetch(endpoint)
      .then((d) => setRows(Array.isArray(d) ? d : d.docs || []))
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, [endpoint]);

  const reset = () => { setForm({}); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await adminFetch(editingId ? `${endpoint}/${editingId}` : endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      reset();
      load();
    } catch (err) { setError(err.message); }
  };

  const edit = (row) => {
    setEditingId(row._id);
    const f = {};
    fields.forEach((x) => (f[x.name] = row[x.name] ?? ""));
    setForm(f);
  };

  const remove = async (row) => {
    if (!confirm("Delete this record?")) return;
    try {
      await adminFetch(`${endpoint}/${row._id}`, { method: "DELETE" });
      load();
    } catch (err) { setError(err.message); }
  };

  const renderInput = (f) => {
    const common = {
      id: f.name,
      value: form[f.name] ?? "",
      required: f.required !== false,
      onChange: (e) => setForm({ ...form, [f.name]: e.target.value }),
    };
    if (f.options)
      return (
        <select {...common}>
          <option value="">Select…</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    if (f.type === "textarea") return <textarea {...common} rows={3} />;
    return <input {...common} type={f.type || "text"} />;
  };

  return (
    <div>
      <h1>{title}</h1>
      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      <form onSubmit={submit} style={{ display: "grid", gap: 8, maxWidth: 420, marginBottom: 24 }}>
        {fields.map((f) => (
          <label key={f.name}>
            {f.label}
            <br />
            {renderInput(f)}
          </label>
        ))}
        <div>
          <button type="submit">{editingId ? "Update" : "Add"}</button>
          {editingId && <button type="button" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <table>
        <thead>
          <tr>
            {columns.map((c) => <th key={c.label}>{c.label}</th>)}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id}>
              {columns.map((c) => (
                <td key={c.label}>{c.render ? c.render(r) : r[c.key] ?? "—"}</td>
              ))}
              <td>
                {!noEdit && <button onClick={() => edit(r)}>Edit</button>}{" "}
                <button onClick={() => remove(r)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p>No records yet.</p>}
    </div>
  );
}