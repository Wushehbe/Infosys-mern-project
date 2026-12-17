import { useNavigate } from "react-router";

export default function AdminSettings() {
  const navigate = useNavigate();
  const logout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    navigate("/admin/login", { replace: true });
  };
  return (
    <div>
      <h1>Settings</h1>
      <p>Admin credentials are managed in the server's .env file.</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}