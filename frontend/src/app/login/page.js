"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import styles from "./login.module.css";

export default function LoginPage() {
  const { login } = useAuth();
  const router    = useRouter();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(e, em, pw) {
    e.preventDefault();
    setEmail(em);
    setPassword(pw);
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>S</span>
          <span className={styles.logoText}>SecureBank</span>
        </div>

        <h1 className={styles.title}>Sign in</h1>
        <p className={styles.sub}>Enter your credentials to access your account</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              type="email"
              className={styles.input}
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              type="password"
              className={styles.input}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className={styles.divider}><span>Demo accounts</span></div>
        <div className={styles.demos}>
          <button className={styles.demoBtn} onClick={e => fillDemo(e, "john@securebank.com",  "password123")}>John Smith</button>
          <button className={styles.demoBtn} onClick={e => fillDemo(e, "sarah@securebank.com", "password123")}>Sarah Johnson</button>
          <button className={styles.demoBtn} onClick={e => fillDemo(e, "admin@securebank.com", "admin123")}>Admin</button>
        </div>
      </div>
    </div>
  );
}
