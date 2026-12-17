import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";

export default function AdminProtected() {
  const [status, setStatus] = useState("loading"); // loading | ok | denied
  const location = useLocation();

  useEffect(() => {
    fetch("/api/admin/auth/me")
      .then((r) => setStatus(r.ok ? "ok" : "denied"))
      .catch(() => setStatus("denied"));
  }, []);

  if (status === "loading") return <p>Checking access…</p>;
  if (status === "denied")
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}