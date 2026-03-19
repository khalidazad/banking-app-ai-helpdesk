"use client";
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore session from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("sb_token");
    const savedUser = localStorage.getItem("sb_user");
    if (saved && savedUser) {
      setToken(saved);
      setUser(JSON.parse(savedUser));
    }
    setReady(true);
  }, []);

  async function login(email, password) {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? "Login failed");
    }
    const data = await res.json();
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("sb_token", data.token);
    localStorage.setItem("sb_user", JSON.stringify(data.user));
    return data;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("sb_token");
    localStorage.removeItem("sb_user");
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, ready, isLoggedIn: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
