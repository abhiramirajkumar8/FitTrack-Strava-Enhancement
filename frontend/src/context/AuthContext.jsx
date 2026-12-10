import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fittrack_user")) || null; }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("fittrack_token");
    if (!token) { setInitializing(false); return; }
    api.get("/auth/me").then(({ data }) => {
      setUser(data.user);
      localStorage.setItem("fittrack_user", JSON.stringify(data.user));
    }).catch(() => {
      localStorage.removeItem("fittrack_token");
      localStorage.removeItem("fittrack_user");
      setUser(null);
    }).finally(() => setInitializing(false));
  }, []);

  async function authenticate(path, payload) {
    setLoading(true);
    try {
      const { data } = await api.post(path, payload);
      localStorage.setItem("fittrack_token", data.token);
      localStorage.setItem("fittrack_user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally { setLoading(false); }
  }
  function logout() {
    localStorage.removeItem("fittrack_token");
    localStorage.removeItem("fittrack_user");
    setUser(null);
  }
  return <AuthContext.Provider value={{
    user, loading, initializing, logout,
    login: (email, password) => authenticate("/auth/login", { email, password }),
    register: (name, email, password) => authenticate("/auth/register", { name, email, password }),
  }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
