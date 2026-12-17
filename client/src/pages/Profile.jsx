import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Profile() {
  const [c, setC] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => { api("/api/profile").then((d) => setC(d.customer)).catch((e) => setMessage(e.message)); }, []);

  async function onSubmit(e) {
    e.preventDefault();
    try {
      const d = await api("/api/profile", { method: "PUT", body: Object.fromEntries(new FormData(e.target)) });
      setC(d.customer);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!c) return <p className="loading-state">{message || "Loading..."}</p>;

  return (
    <section className="card">
      <h2>Personal Information</h2>
      {message && <p className="notice">{message}</p>}
      <form onSubmit={onSubmit} className="form-stack">
        <div className="form-group"><label htmlFor="name">Full Name</label><input id="name" name="name" defaultValue={c.name || ""} required /></div>
        <div className="form-group"><label htmlFor="email">Email</label><input type="email" id="email" name="email" defaultValue={c.email || ""} required /></div>
        <div className="form-group"><label htmlFor="phone">Phone Number</label><input type="tel" id="phone" name="phone" defaultValue={c.phone || ""} /></div>
        <div className="form-group"><label htmlFor="address">Address</label><input id="address" name="address" defaultValue={c.address || ""} /></div>
        <div className="form-group"><label htmlFor="birthdate">Date of Birth</label><input type="date" id="birthdate" name="birthdate" defaultValue={c.birthdate || ""} /></div>
        <div className="form-group">
          <label htmlFor="gender">Gender</label>
          <select id="gender" name="gender" defaultValue={c.gender || "Male"}>
            {["Male", "Female", "Other"].map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="action-row"><button type="submit">Update Profile</button></div>
      </form>
    </section>
  );
}