import { Routes, Route, Navigate } from "react-router";
import { useAuth } from "./context/AuthContext.jsx";

import Layout from "./components/Layout";          // adjust paths to your files
import Login from "./pages/Login";
import Home from "./pages/Home";
import Search from "./pages/Search";
import FlightDetails from "./pages/FlightDetails";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";
import Confirmation from "./pages/Confirmation";
import Bookings from "./pages/Bookings";
import Cancel from "./pages/Cancel";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Support from "./pages/Support";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminProtected from "./pages/admin/AdminProtected";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminFlights from "./pages/admin/AdminFlights";
import AdminSchedule from "./pages/admin/AdminSchedule";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminPassengers from "./pages/admin/AdminPassengers";
import AdminPassengerDetail from "./pages/admin/AdminPassengerDetail";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminSeats from "./pages/admin/AdminSeats";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import {
  AdminAircraft,
  AdminAirports,
  AdminRoutes,
  AdminNotifications,
} from "./pages/admin/crudPages";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Passenger area */}
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/flights/:id" element={<FlightDetails />} />
        <Route path="/booking/:flightId" element={<Booking />} />
        <Route path="/payment/:id" element={<Payment />} />
        <Route path="/confirmation/:id" element={<Confirmation />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/cancel/:id" element={<Cancel />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/support" element={<Support />} />
      </Route>

      {/* Admin area */}
      <Route element={<AdminProtected />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="flights" element={<AdminFlights />} />
          <Route path="schedule" element={<AdminSchedule />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="passengers" element={<AdminPassengers />} />
          <Route path="passengers/:id" element={<AdminPassengerDetail />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="seats" element={<AdminSeats />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="aircraft" element={<AdminAircraft />} />
          <Route path="airports" element={<AdminAirports />} />
          <Route path="routes" element={<AdminRoutes />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Route>

      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  );
}