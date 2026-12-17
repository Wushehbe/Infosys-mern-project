import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  api("/api/me").then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
}, []);

const login = async (email, password) =>
  setUser(await api("/api/login", { method: "POST", body: { email, password } }));

const logout = async () => {
  await api("/api/logout", { method: "POST" });
  setUser(null);
};

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

