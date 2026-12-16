import { createContext, useContext, useEffect, useState } from "react";
import api, { setAccessToken } from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [pengguna, setPengguna] = useState(null);
  const [loading, setLoading] = useState(true);

  // pulihkan sesi setelah reload
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.post("/auth/refresh");
        setAccessToken(data.token);
        const me = await api.get("/auth/me");
        setPengguna(me.data.pengguna);
      } catch {
        setAccessToken(null);
        setPengguna(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    setAccessToken(data.token);
    setPengguna(data.pengguna);
    return data.pengguna;
  }

  async function register(nama_pengguna, email, password) {
    const { data } = await api.post("/auth/register", { nama_pengguna, email, password });
    return data.pengguna;         
  }

  async function logout() {
    try { await api.post("/auth/logout"); }
    finally {
      setAccessToken(null);
      setPengguna(null);
    }
  }

  return (
    <AuthContext.Provider value={{ pengguna, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);