import { NavLink, Outlet, useNavigate } from "react-router";
import "./praccss.css";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/flights", "Flights"],
  ["/admin/schedule", "Schedule"],
  ["/admin/bookings", "Bookings"],
  ["/admin/passengers", "Passengers"],
  ["/admin/payments", "Payments"],
  ["/admin/seats", "Seats"],
  ["/admin/reports", "Reports"],
  ["/admin/aircraft", "Aircraft"],
  ["/admin/airports", "Airports"],
  ["/admin/routes", "Routes"],
  ["/admin/notifications", "Notifications"],
  ["/admin/settings", "Settings"],
];

export default function AdminLayout() {
  const navigate = useNavigate();

  const logout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <nav className="sidebar-nav">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              title={label}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
              style={{ color: "#fff", textDecoration: "none", fontWeight: 700 }}
            >
              {label[0]}
            </NavLink>
          ))}
        </nav>
      </aside>

      <header className="topbar">
        <span className="brand-title">AirportCockpit</span>
        <button onClick={logout}>Logout</button>
      </header>

      <main className="content-area" style={{ overflow: "auto", padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}