import { useState } from "react";
import { useNavigate, useLocation } from "react-router";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/admin";

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || `Login failed (${r.status})`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f1f5f9" }}>
      <form onSubmit={submit}
        style={{ width: 340, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 28, display: "grid", gap: 14 }}>
        <h1 style={{ fontSize: "1.3rem" }}>Admin Login</h1>

        <label>
          Username
          <input type="text" autoComplete="username" required autoFocus
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            style={{ width: "100%", padding: 9, marginTop: 4 }} />
        </label>

        <label>
          Password
          <input type="password" autoComplete="current-password" required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            style={{ width: "100%", padding: 9, marginTop: 4 }} />
        </label>

        {error && <p role="alert" style={{ color: "#dc2626", fontSize: "0.85rem" }}>{error}</p>}

        <button type="submit" disabled={loading}
          style={{ padding: 10, background: "#0284c7", color: "#fff", border: 0, borderRadius: 8, cursor: "pointer" }}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}