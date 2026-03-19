"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import styles from "./HelpWidget.module.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

const SUGGESTIONS = [
  "What is your refund policy?",
  "My card was declined — what do I do?",
  "How do I reset my password?",
  "How long do ACH transfers take?",
  "How do I report a lost card?",
];

export default function HelpWidget({ token, userName }) {
  const [open,           setOpen]           = useState(false);
  const [messages,       setMessages]       = useState([]);
  const [input,          setInput]          = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [loading,        setLoading]        = useState(false);
  const [error,          setError]          = useState(null);
  const [sessionReady,   setSessionReady]   = useState(false);
  const [unread,         setUnread]         = useState(0);

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Create conversation when widget opens for the first time
  useEffect(() => {
    if (!open || conversationId || !token) return;

    async function startSession() {
      try {
        const res = await fetch(`${API}/api/conversation`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to start session");
        const data = await res.json();
        setConversationId(data.id);
        setSessionReady(true);
        // Welcome message
        setMessages([{
          role: "assistant",
          content: `Hi ${userName?.split(" ")[0] ?? "there"}! I'm your SecureBank AI assistant. How can I help you today?`,
        }]);
      } catch {
        setError("Could not connect to helpdesk. Please try again.");
      }
    }

    startSession();
  }, [open, token, conversationId, userName]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Clear unread count when opened
  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  const sendMessage = useCallback(async (text) => {
    const question = (text ?? input).trim();
    if (!question || loading || !sessionReady) return;

    setInput("");
    setError(null);
    setMessages(prev => [...prev, { role: "user", content: question }]);
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ conversationId, question }),
      });

      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.error ?? `Error ${res.status}`);
      }

      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.answer }]);
      if (!open) setUnread(n => n + 1);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setMessages(prev => prev.slice(0, -1));
      setInput(question);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [input, loading, sessionReady, conversationId, token, open]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const isEmpty = messages.length === 0;

  return (
    <>
      {/* Floating trigger button */}
      <button
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Open help"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        )}
        {!open && unread > 0 && <span className={styles.badge}>{unread}</span>}
      </button>

      {/* Widget panel */}
      {open && (
        <div className={styles.panel}>

          {/* Header */}
          <div className={styles.panelHeader}>
            <div className={styles.headerLeft}>
              <div className={styles.headerAvatar}>AI</div>
              <div>
                <p className={styles.headerTitle}>SecureBank Help</p>
                <p className={styles.headerStatus}>
                  <span className={styles.statusDot} />
                  {sessionReady ? "Online" : "Connecting…"}
                </p>
              </div>
            </div>
            <button className={styles.closeBtn} onClick={() => setOpen(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          {/* Messages */}
          <div className={styles.messages}>
            {isEmpty && !sessionReady && (
              <div className={styles.connecting}>
                <span className={styles.spinner} />
                <p>Connecting to helpdesk…</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`${styles.message} ${msg.role === "user" ? styles.msgUser : styles.msgAI}`}>
                {msg.role === "assistant" && <div className={styles.msgAvatar}>AI</div>}
                <div className={styles.bubble}>
                  {msg.content.split("\n").map((line, j) => (
                    <p key={j} className={styles.line}>{line}</p>
                  ))}
                </div>
              </div>
            ))}

            {/* Suggestions — shown after welcome message */}
            {messages.length === 1 && !loading && (
              <div className={styles.suggestions}>
                {SUGGESTIONS.map(s => (
                  <button key={s} className={styles.suggestion} onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Typing dots */}
            {loading && (
              <div className={`${styles.message} ${styles.msgAI}`}>
                <div className={styles.msgAvatar}>AI</div>
                <div className={`${styles.bubble} ${styles.typingBubble}`}>
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                </div>
              </div>
            )}

            {error && <div className={styles.errorBanner}>⚠ {error}</div>}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className={styles.inputArea}>
            <div className={styles.inputRow}>
              <textarea
                ref={inputRef}
                className={styles.input}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={sessionReady ? "Ask a question…" : "Connecting…"}
                disabled={!sessionReady || loading}
                rows={1}
              />
              <button
                className={styles.sendBtn}
                onClick={() => sendMessage()}
                disabled={!input.trim() || !sessionReady || loading}
              >
                {loading
                  ? <span className={styles.sendSpinner} />
                  : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                }
              </button>
            </div>
            <p className={styles.disclaimer}>Answers based on official SecureBank documentation</p>
          </div>

        </div>
      )}
    </>
  );
}
