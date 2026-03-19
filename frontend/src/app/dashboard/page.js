"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import HelpWidget from "@/components/HelpWidget";
import styles from "./dashboard.module.css";

// Mock banking data
const ACCOUNTS = [
  { id: 1, name: "Current Account",  number: "****4821", balance: 12458.50, currency: "USD" },
  { id: 2, name: "Savings Account",  number: "****7293", balance: 34920.00, currency: "USD" },
  { id: 3, name: "Credit Card",      number: "****1156", balance: -1240.75, currency: "USD" },
];

const TRANSACTIONS = [
  { id: 1, description: "Amazon Purchase",     amount: -89.99,   date: "Mar 18", type: "debit",  icon: "🛒" },
  { id: 2, description: "Salary Deposit",      amount: 4500.00,  date: "Mar 15", type: "credit", icon: "💰" },
  { id: 3, description: "Netflix",             amount: -15.99,   date: "Mar 14", type: "debit",  icon: "🎬" },
  { id: 4, description: "Coffee Shop",         amount: -6.50,    date: "Mar 14", type: "debit",  icon: "☕" },
  { id: 5, description: "Transfer from Sarah", amount: 250.00,   date: "Mar 12", type: "credit", icon: "↩️" },
  { id: 6, description: "Electricity Bill",    amount: -120.00,  date: "Mar 10", type: "debit",  icon: "⚡" },
];

export default function Dashboard() {
  const { user, token, logout, isLoggedIn, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !isLoggedIn) router.replace("/login");
  }, [ready, isLoggedIn, router]);

  if (!ready || !user) return <div className={styles.loading}><span className={styles.spinner} /></div>;

  const totalBalance = ACCOUNTS.reduce((s, a) => s + a.balance, 0);

  return (
    <div className={styles.shell}>

      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <span className={styles.logoMark}>S</span>
          <span className={styles.logoText}>SecureBank</span>
        </div>

        <nav className={styles.nav}>
          {[
            { icon: "◼", label: "Dashboard",    active: true  },
            { icon: "◻", label: "Accounts",     active: false },
            { icon: "⇄", label: "Transfers",    active: false },
            { icon: "↑", label: "Payments",     active: false },
            { icon: "◷", label: "History",      active: false },
            { icon: "⚙", label: "Settings",     active: false },
          ].map(({ icon, label, active }) => (
            <button key={label} className={`${styles.navItem} ${active ? styles.navActive : ""}`}>
              <span className={styles.navIcon}>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarUser}>
          <div className={styles.avatar}>{user.name.charAt(0)}</div>
          <div>
            <p className={styles.userName}>{user.name}</p>
            <p className={styles.userRole}>{user.role}</p>
          </div>
          <button onClick={logout} className={styles.logoutBtn} title="Sign out">⏻</button>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────── */}
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.greeting}>Good morning, {user.name.split(" ")[0]} 👋</h1>
            <p className={styles.headerSub}>Here's your financial overview</p>
          </div>
          <div className={styles.headerDate}>
            {new Date().toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" })}
          </div>
        </header>

        {/* Total balance hero */}
        <div className={styles.heroCard}>
          <p className={styles.heroLabel}>Total net worth</p>
          <p className={styles.heroBalance}>
            ${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className={styles.heroSub}>Across {ACCOUNTS.length} accounts</p>
          <div className={styles.heroBadge}>+2.4% this month</div>
        </div>

        {/* Account cards */}
        <h2 className={styles.sectionTitle}>Your accounts</h2>
        <div className={styles.accountGrid}>
          {ACCOUNTS.map(acc => (
            <div key={acc.id} className={`${styles.accountCard} ${acc.balance < 0 ? styles.negCard : ""}`}>
              <div className={styles.accountTop}>
                <p className={styles.accountName}>{acc.name}</p>
                <p className={styles.accountNum}>{acc.number}</p>
              </div>
              <p className={`${styles.accountBalance} ${acc.balance < 0 ? styles.negBal : ""}`}>
                {acc.balance < 0 ? "-" : ""}${Math.abs(acc.balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
          ))}
        </div>

        {/* Recent transactions */}
        <h2 className={styles.sectionTitle}>Recent transactions</h2>
        <div className={styles.txList}>
          {TRANSACTIONS.map(tx => (
            <div key={tx.id} className={styles.txRow}>
              <div className={styles.txIcon}>{tx.icon}</div>
              <div className={styles.txDetails}>
                <p className={styles.txDesc}>{tx.description}</p>
                <p className={styles.txDate}>{tx.date}</p>
              </div>
              <p className={`${styles.txAmount} ${tx.type === "credit" ? styles.credit : styles.debit}`}>
                {tx.type === "credit" ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* ── AI Help Widget ───────────────────────────────── */}
      <HelpWidget token={token} userName={user.name} />

    </div>
  );
}
