import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <header className="portal-header">
        <div className="header-inner">
          <h1>Flight Aviation Management System</h1>
          <h2>Welcome, {user?.name || "Passenger"}!</h2>
          <p className="portal-subtitle">Passenger Portal</p>
          <nav className="portal-nav">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/search">Search Flights</NavLink>
            <NavLink to="/bookings">My Bookings</NavLink>
            <NavLink to="/profile">My Profile</NavLink>
            <NavLink to="/settings">Settings</NavLink>
            <NavLink to="/support">Support</NavLink>
            <button type="button" onClick={handleLogout}>Logout</button>
          </nav>
        </div>
      </header>
      <main className="portal-content"><Outlet /></main>
    </>
  );
}