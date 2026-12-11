"use client";

// Chat de la página con la IA. Primero pide los datos (se guardan como lead con source "chat",
// llegan los mismos correos que con el formulario y cuenta como conversión de Google Ads);
// después la IA contesta con la información del negocio (/api/chat).
// Al cerrar el chat o salir de la página, la conversación le llega al admin por correo.
//
// <ChatWidget /> muestra la burbuja abajo a la derecha.
// <ChatWidget bubble={false} /> no muestra burbuja: se abre con <ContactChatButton /> u openChat().
import { useEffect, useRef, useState } from "react";
import { saveLead, isValidEmail } from "../leads";
import { trackConversion } from "../ads";

const C = {
  navy: "#1a2e4a", navyDark: "#0f1e30", blue: "#0ea5e9", sky: "#38bdf8", white: "#ffffff",
  offWhite: "#f8fafc", border: "#e2e8f0", text: "#1e293b", muted: "#64748b", light: "#94a3b8",
};
const PHONE = "+18556846989";
const PHONE_LABEL = "(855) 684-6989";
const OPEN_EVENT = "cbd:open-chat";
const STORE_KEY = "cbd-chat";
const MAX_MESSAGES = 40;

export function openChat() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
}

function load() {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || "null"); } catch { return null; }
}
function store(value) {
  try { sessionStorage.setItem(STORE_KEY, JSON.stringify(value)); } catch {}
}

function ChatIcon({ size = 26 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function ChatWidget({ bubble = true, bottom = 20, mobileBottom }) {
  const [open, setOpen] = useState(false);
  const [lead, setLead] = useState(null); // { first_name, email, phone } después de guardarlo
  const [form, setForm] = useState({ firstName: "", email: "", phone: "" });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sentRef = useRef(0); // cuántos mensajes ya se mandaron por correo al admin
  const listRef = useRef(null);
  const stateRef = useRef({ lead: null, messages: [] });
  stateRef.current = { lead, messages };

  // Recupera la conversación al cambiar de página (misma pestaña)
  useEffect(() => {
    const saved = load();
    if (saved?.lead) {
      setLead(saved.lead);
      setMessages(Array.isArray(saved.messages) ? saved.messages : []);
      sentRef.current = saved.sent || 0;
    }
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    // Abrir con callbydani.com/?chat=1
    if (new URLSearchParams(window.location.search).get("chat") === "1") setOpen(true);
    // Al salir de la página, manda la conversación al admin
    const onHide = () => sendTranscript();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  useEffect(() => {
    if (lead) store({ lead, messages, sent: sentRef.current });
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [lead, messages, open]);

  function sendTranscript() {
    const { lead: l, messages: m } = stateRef.current;
    if (!l || m.length <= sentRef.current || !m.some(x => x.role === "user")) return;
    try {
      const blob = new Blob([JSON.stringify({ lead: l, messages: m })], { type: "application/json" });
      navigator.sendBeacon("/api/chat/transcript", blob);
      sentRef.current = m.length;
      store({ lead: l, messages: m, sent: sentRef.current });
    } catch {}
  }

  function close() {
    setOpen(false);
    sendTranscript();
  }

  async function startChat(e) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.trim()) { setError("Please enter your name and email."); return; }
    if (!isValidEmail(form.email)) { setError("Please enter a valid email."); return; }
    setBusy(true);
    setError("");
    const newLead = { first_name: form.firstName.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim() };
    const err = await saveLead({ ...newLead, source: "chat", message: "Started a website chat" });
    setBusy(false);
    if (err) { setError(`Something went wrong. Please try again or call ${PHONE_LABEL}.`); return; }
    trackConversion("lead");
    setLead(newLead);
    setMessages([{
      role: "assistant",
      content: `Thanks, ${newLead.first_name}! Our team has your details. What would you like to know about CallByDani?\n\n¿Prefiere español? Escríbame en español.`,
    }]);
  }

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    if (messages.length >= MAX_MESSAGES) { setError(`This chat is getting long. Please call us at ${PHONE_LABEL}.`); return; }
    const next = [...messages, { role: "user", content: text.slice(0, 1500) }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, messages: next }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.reply) throw new Error(body.error || "No reply");
      setMessages(m => [...m, { role: "assistant", content: body.reply }]);
    } catch {
      setError(`Sorry, I couldn't answer just now. Please try again, or call us at ${PHONE_LABEL}.`);
    } finally {
      setBusy(false);
    }
  }

  const input_ = {
    width: "100%", background: C.white, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text,
    padding: "11px 12px", fontSize: 16, outline: "none", fontFamily: "inherit", boxSizing: "border-box",
  };
  const label = { display: "block", color: C.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, marginBottom: 5 };

  return (
    <>
      <style>{`
        .cbd-chat-pos { bottom: ${bottom}px; }
        ${mobileBottom != null ? `@media (max-width: 719px) { .cbd-chat-pos { bottom: ${mobileBottom}px; } }` : ""}
        .cbd-chat-panel { right: 16px; width: 370px; height: min(560px, calc(100vh - 120px)); }
        @media (max-width: 480px) { .cbd-chat-panel { right: 8px; left: 8px; width: auto; height: min(560px, calc(100vh - 110px)); } }
      `}</style>

      {bubble && !open && (
        <button type="button" onClick={() => setOpen(true)} aria-label="Chat with us" className="cbd-chat-pos" style={{
          position: "fixed", right: 16, zIndex: 60, height: 56, borderRadius: 28, border: "none", cursor: "pointer",
          background: C.blue, color: C.white, display: "flex", alignItems: "center", gap: 8, padding: "0 20px 0 16px",
          fontWeight: 800, fontSize: 15, fontFamily: "inherit", boxShadow: "0 8px 30px rgba(15,30,48,0.35)",
        }}>
          <ChatIcon size={22} /> Chat with us
        </button>
      )}

      {open && (
        <div role="dialog" aria-label="Chat with CallByDani" className="cbd-chat-pos cbd-chat-panel" style={{
          position: "fixed", zIndex: 70, background: C.white, borderRadius: 18, overflow: "hidden", display: "flex", flexDirection: "column",
          boxShadow: "0 20px 60px rgba(15,30,48,0.35)", border: `1px solid ${C.border}`, fontFamily: "inherit", color: C.text,
        }}>
          <div style={{ background: C.navyDark, color: C.white, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center" }}><ChatIcon size={18} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>CallByDani</div>
              <div style={{ color: C.light, fontSize: 12 }}>AI assistant · English & Español</div>
            </div>
            <button type="button" onClick={close} aria-label="Close chat" style={{ background: "transparent", border: "none", color: C.white, cursor: "pointer", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>

          {!lead ? (
            <form onSubmit={startChat} noValidate style={{ padding: 18, overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 17, color: C.navy, marginBottom: 4 }}>Hi! Before we start, who are we talking to?</div>
                <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.5 }}>So our team can follow up with you. ¿Prefiere español? Con gusto.</div>
              </div>
              <div>
                <label style={label} htmlFor="chat-name">FIRST NAME *</label>
                <input id="chat-name" autoComplete="given-name" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} style={input_} />
              </div>
              <div>
                <label style={label} htmlFor="chat-email">EMAIL *</label>
                <input id="chat-email" type="email" autoComplete="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} style={input_} />
              </div>
              <div>
                <label style={label} htmlFor="chat-phone">PHONE</label>
                <input id="chat-phone" type="tel" autoComplete="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} style={input_} />
              </div>
              {error && <div role="alert" style={{ color: "#dc2626", fontSize: 13 }}>{error}</div>}
              <button type="submit" disabled={busy} style={{
                padding: "13px 0", background: C.navy, color: C.white, border: "none", borderRadius: 12, fontWeight: 800, fontSize: 15,
                cursor: busy ? "not-allowed" : "pointer", fontFamily: "inherit",
              }}>{busy ? "Starting..." : "Start chat →"}</button>
              <div style={{ color: C.muted, fontSize: 11, textAlign: "center" }}>
                By starting the chat you agree to our <a href="/privacy" style={{ color: C.blue }}>Privacy Policy</a>.
              </div>
            </form>
          ) : (
            <>
              <div ref={listRef} aria-live="polite" style={{ flex: 1, overflowY: "auto", padding: 14, background: C.offWhite, display: "flex", flexDirection: "column", gap: 10 }}>
                {messages.map((m, i) => (
                  <div key={i} style={{
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "85%",
                    background: m.role === "user" ? C.blue : C.white, color: m.role === "user" ? C.white : C.text,
                    border: m.role === "user" ? "none" : `1px solid ${C.border}`,
                    borderRadius: 14, padding: "10px 13px", fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere",
                  }}>{m.content}</div>
                ))}
                {busy && <div style={{ alignSelf: "flex-start", color: C.muted, fontSize: 13 }}>Typing…</div>}
              </div>
              {error && <div role="alert" style={{ color: "#dc2626", fontSize: 12, padding: "8px 14px 0" }}>{error}</div>}
              <form onSubmit={send} style={{ display: "flex", gap: 8, padding: 12, borderTop: `1px solid ${C.border}` }}>
                <label htmlFor="chat-input" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Message</label>
                <input id="chat-input" value={input} onChange={e => setInput(e.target.value)} placeholder="Type your question..." maxLength={1500}
                  style={{ ...input_, flex: 1 }} />
                <button type="submit" disabled={busy || !input.trim()} aria-label="Send" style={{
                  width: 46, flex: "none", border: "none", borderRadius: 10, background: C.blue, color: C.white,
                  cursor: busy ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  opacity: busy || !input.trim() ? 0.6 : 1,
                }}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></svg>
                </button>
              </form>
              <a href={`tel:${PHONE}`} style={{ textAlign: "center", fontSize: 12, color: C.muted, padding: "0 0 10px", textDecoration: "none" }}>
                Prefer to talk? Call <span style={{ color: C.blue, fontWeight: 700 }}>{PHONE_LABEL}</span>
              </a>
            </>
          )}
        </div>
      )}
    </>
  );
}

// Botón "Contact us" para el final de las páginas: abre el chat (que primero pide los datos).
export function ContactChatButton({ dark = false }) {
  return (
    <section style={{ padding: "48px 20px", background: dark ? C.navyDark : C.offWhite, textAlign: "center" }}>
      <div style={{ fontWeight: 800, fontSize: 22, color: dark ? C.white : C.navy, marginBottom: 8 }}>Have a question?</div>
      <div style={{ color: dark ? C.light : C.muted, fontSize: 15, marginBottom: 18 }}>Chat with us now, in English or Spanish.</div>
      <button type="button" onClick={openChat} style={{
        display: "inline-flex", alignItems: "center", gap: 10, background: C.blue, color: C.white, border: "none", borderRadius: 12,
        padding: "14px 26px", fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit",
      }}>
        <ChatIcon size={20} /> Contact us
      </button>
    </section>
  );
}
