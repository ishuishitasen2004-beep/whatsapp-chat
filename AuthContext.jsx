import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createApiClient } from "../lib/api";

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const api = useMemo(
    () =>
      createApiClient({
        baseURL: API_URL,
        getToken: () => token,
      }),
    [token]
  );

  useEffect(() => {
    let mounted = true;

    async function boot() {
      try {
        if (!token) {
          if (mounted) setUser(null);
          return;
        }
        const res = await api.get("/api/auth/me");
        if (mounted) setUser(res.data.user);
      } catch (_err) {
        // Token invalid/expired
        localStorage.removeItem("token");
        if (mounted) {
          setToken("");
          setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    setLoading(true);
    boot();
    return () => {
      mounted = false;
    };
  }, [token]);

  async function login(username, password) {
    const res = await api.post("/api/auth/login", { username, password });
    localStorage.setItem("token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  }

  async function register(username, password) {
    const res = await api.post("/api/auth/register", { username, password });
    localStorage.setItem("token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
  }

  const value = useMemo(
    () => ({ api, token, user, loading, login, register, logout, apiUrl: API_URL }),
    [api, token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

