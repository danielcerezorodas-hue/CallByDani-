"use client";

import { useState } from "react";
import { saveLead, isValidEmail } from "../leads";
import { trackConversion } from "../ads";
import ChatWidget, { ContactChatButton } from "../components/ChatWidget";
import { IconBadge } from "../components/LineIcon";

const C = {
  navy: "#1a2e4a",
  navyDark: "#0f1e30",
  navyLight: "#243d5c",
  blue: "#0ea5e9",
  sky: "#38bdf8",
  white: "#ffffff",
  offWhite: "#f8fafc",
  border: "#e2e8f0",
  text: "#1e293b",
  muted: "#64748b",
  light: "#94a3b8",
  green: "#22c55e",
};

// Precio por agente según cuántos agentes contrata el cliente.
// Si cambias estos precios, cámbialos también en Stripe.
const TIERS = [
    { min: 1, max: 1, price: 1997, label: "1 agent", note: "Perfect to get started" },
  { min: 2, max: 3, price: 1697, label: "2–3 agents", note: "Save $300 per agent", popular: true },
  { min: 4, max: Infinity, price: 1550, label: "4+ agents", note: "Save $447 per agent · Extended coverage" },
];

// Plan de mensajes (contestamos correos, chat, SMS, WhatsApp y redes). Todavía no está en Stripe: se contrata por /contact.
const MESSAGE_PLAN = {
  price: 450,
  included: 100,
  extra: 4.5,
  features: [
    "Email, website chat, SMS/text, WhatsApp, Facebook & Instagram messages",
    "Answered by real bilingual agents, in English & Spanish",
    "100 conversations included",
    "$4.50 per extra conversation",
    "Monday to Friday, 8 am – 6 pm",
  ],
};
// Promoción de Navidad: mensajes incluidos por $100 extra al mes por cada agente de llamadas.
const XMAS_MESSAGES_ADDON = 100;

// Plan de IA (precio fijo). Si cambias el precio, cámbialo también en Stripe.
const AI_PLAN = {
  price: 197,
  features: [
    "AI voice receptionist 24/7",
    "English & Spanish",
    "600 minutes included",
    "$0.25 per extra minute",
    "Lead capture & call summaries",
  ],
};

const HOURS_PER_AGENT = 40; // 8 horas x 5 días
const MAX_AGENTS = 20;
const HOURS_PER_MONTH = (HOURS_PER_AGENT * 52) / 12; // ~173 horas al mes

function priceFor(agents) {
  return TIERS.find(t => agents >= t.min && agents <= t.max).price;
}

function money(n) {
  return "$" + n.toLocaleString("en-US");
}

// Precio por hora de un agente (precio mensual ÷ ~173 horas)
function hourly(price) {
  return "$" + (price / HOURS_PER_MONTH).toFixed(2);
}

const INCLUDED = [
  { icon: "phone", title: "Unlimited calls", desc: "Every call during your agent's shift. No per-minute charges, no surprises." },
  { icon: "dollar", title: "Sales", desc: "Your agent sells your products and services, not just takes messages." },
  { icon: "calendar", title: "Appointments & calendar", desc: "Books, confirms and reschedules directly on your calendar." },
  { icon: "target", title: "Lead generation", desc: "Captures and qualifies every caller so no opportunity slips away." },
  { icon: "globe", title: "Bilingual EN/ES", desc: "Your customers are served in the language they're most comfortable with." },
  { icon: "bot", title: "AI copilot", desc: "Trained on your prices, policies and services to give the right answer every time." },
  { icon: "mic", title: "Call recordings", desc: "Every call recorded so you can review quality anytime." },
  { icon: "clipboard", title: "Instant summaries", desc: "A summary of every call sent to your email or WhatsApp." },
];

const FAQ = [
  {
    q: "What does \"unlimited calls\" mean?",
    a: "Your agent answers every call that comes in during their shift (8 hours a day, Monday to Friday). You pay a flat monthly price per agent — never per call or per minute.",
  },
  {
    q: "Why is it cheaper with more agents?",
    a: "The more agents you have, the more efficiently we can train and supervise your team, so we pass the savings on to you. With 5 or more agents you can have coverage 24 hours a day, 7 days a week.",
  },
  {
    q: "Is my agent a real person?",
    a: "Yes. Your agent is a real, bilingual person dedicated to your business, supported by an AI copilot that knows your business inside and out.",
  },
  {
    q: "How does the free first week work?",
    a: "Your first week is a free launch week. Monday is onboarding (our policies, your policies and security), Tuesday is training with mock calls, Wednesday your agent takes their first supervised live calls, and Thursday and Friday they answer your calls with feedback every two hours. The next Monday they answer on their own. If your business needs more training time, any additional week is billed to you.",
  },
  {
    q: "How does billing work with the free first week?",
    a: "You'll add a card when you sign up, but you won't be charged anything during your free first week. If you decide it's not for you, just let us know before day 8 and you'll never be charged. If you stay, your first month and the one-time setup fee are charged on day 8, and your dedicated agent is assigned to your business, already trained during your first week. After that, you're billed monthly.",
  },
  {
    q: "Can I add more agents later?",
    a: "Yes. Start with one agent and add more whenever your call volume grows. Your price per agent drops automatically when you reach the next tier.",
  },
  {
    q: "What is Message Answering?",
    a: "Our bilingual agents answer your customers' emails, website chats, texts, WhatsApp and Facebook and Instagram messages for you, Monday to Friday from 8 am to 6 pm. It's $450 a month with 100 conversations included, and $4.50 for each extra conversation. In December, get 10% off your first month when you sign up for Message Answering on its own. Christmas promo: if you hire dedicated agents for your calls, add message answering for only $100 a month per agent.",
  },
  {
    q: "How does cancellation work?",
    a: "Plans with dedicated agents end at the close of a billing month, and we need at least 30 days' notice. For example, if your billing month ends on June 30, let us know by May 31 and your last month of service will be June. The AI Receptionist plan can be canceled anytime and stays active until the end of your current billing month.",
  },
];

export default function PricingPage() {
  const [agents, setAgents] = useState(1);
  const [loading, setLoading] = useState(null); // qué botón está cargando
  const [checkoutError, setCheckoutError] = useState("");
  const [aiError, setAiError] = useState("");
  const [msgError, setMsgError] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [emailSaved, setEmailSaved] = useState(false);
  const [emailError, setEmailError] = useState("");

  const perAgent = priceFor(agents);
  const total = perAgent * agents;
  const savings = (TIERS[0].price - perAgent) * agents;
  const weeklyHours = agents * HOURS_PER_AGENT;

  function changeAgents(delta) {
    setAgents(a => Math.min(MAX_AGENTS, Math.max(1, a + delta)));
  }

  // "Start my free week": manda a Stripe con la semana gratis (pide tarjeta, cobra el día 8)
  function startTrial() {
    subscribeNow(agents, "trial", true);
  }

  // "Subscribe now": manda a Stripe con la cantidad de agentes
  // Manda a Stripe con la cantidad de agentes elegida.
  // "key" identifica qué botón se presionó (para mostrar "Loading...").
  async function subscribeNow(quantity = agents, key = "calc", trial = false) {
    setLoading(key);
    setCheckoutError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agents: quantity, trial }),
      });
      const data = await res.json();
      if (data.url) {
        await trackConversion("checkout"); // Google Ads; espera máx. 1 s antes de ir a Stripe
        window.location.href = data.url;
        return;
      }
      setCheckoutError("Checkout error: " + (data.error || "unknown"));
    } catch (err) {
      setCheckoutError("Something went wrong. Please try again.");
    }
    setLoading(null);
  }

  // Plan AI Receptionist: suscripción fija, sin cantidad de agentes
  async function subscribeAI(plan = "ai_receptionist") {
    setLoading(plan === "messages" ? "messages" : "ai");
    setAiError("");
    setMsgError("");
    const showError = plan === "messages" ? setMsgError : setAiError;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        await trackConversion("checkout"); // Google Ads; espera máx. 1 s antes de ir a Stripe
        window.location.href = data.url;
        return;
      }
      showError("Checkout error: " + (data.error || "unknown"));
    } catch (err) {
      showError("Something went wrong. Please try again.");
    }
    setLoading(null);
  }

  async function handleNotify() {
    if (!isValidEmail(email)) {
      setEmailError("Please enter a valid email.");
      return;
    }
    setSaving(true);
    setEmailError("");
    const error = await saveLead({ email: email.trim().toLowerCase(), source: "pricing" });
    setSaving(false);
    if (error) {
      setEmailError("Something went wrong. Please try again.");
    } else {
      setEmailSaved(true);
    }
  }

  const eyebrow = { color: C.blue, fontSize: 11, fontWeight: 800, letterSpacing: 2, marginBottom: 12 };
  const h2 = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 900, lineHeight: 1.15 };
  const stepBtn = {
    width: 44, height: 44, borderRadius: 12, border: `1px solid ${C.border}`, background: C.white,
    color: C.navy, fontSize: 22, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
  };

  return (
    <div style={{ background: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", color: C.text, overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&display=swap" rel="stylesheet" />
      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; }`}</style>

      {/* TOP BAR */}
      <nav style={{ background: C.navyDark, padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>☎</div>
          <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 900, fontSize: 20, color: C.white }}>CallByDani</span>
        </a>
        <a href="/contact" style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>Talk to Sales</a>
      </nav>

      {/* HEADER */}
      <section style={{ background: `linear-gradient(160deg, ${C.navyDark} 0%, ${C.navyLight} 100%)`, padding: "72px 24px 96px", textAlign: "center" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ ...eyebrow, color: C.sky }}>PRICING</div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(34px, 5.5vw, 56px)", fontWeight: 900, color: C.white, lineHeight: 1.1, marginBottom: 20 }}>
            One price per agent.<br /><span style={{ fontStyle: "italic", color: C.sky }}>Unlimited calls.</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "clamp(15px, 2vw, 18px)", lineHeight: 1.7 }}>
            A dedicated bilingual agent working for your business 8 hours a day, Monday to Friday.
            No per-minute fees. The more agents you add, the less you pay per agent.
          </p>
        </div>
      </section>

      {/* TIERS */}
      <section style={{ padding: "0 24px", marginTop: -56 }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {/* AI RECEPTIONIST */}
          <div style={{
            background: C.navyDark, color: C.white, borderRadius: 20, padding: "30px 26px", position: "relative",
            display: "flex", flexDirection: "column", border: `2px solid ${C.navyLight}`,
            boxShadow: "0 8px 30px rgba(15,30,48,0.18)",
          }}>
            <div style={{ position: "absolute", top: 18, right: 18, background: `${C.sky}22`, color: C.sky, borderRadius: 20, padding: "3px 12px", fontSize: 10, fontWeight: 800, letterSpacing: 1 }}>NEW · AI</div>
            <div style={{ color: C.sky, fontSize: 11, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>AI RECEPTIONIST</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 44, fontWeight: 900 }}>{money(AI_PLAN.price)}</div>
            <div style={{ color: C.light, fontSize: 13, marginBottom: 16 }}>per month</div>
            <ul style={{ listStyle: "none", flex: 1, marginBottom: 20 }}>
              {AI_PLAN.features.map(f => (
                <li key={f} style={{ display: "flex", gap: 8, fontSize: 13, lineHeight: 1.5, marginBottom: 8, color: "rgba(255,255,255,0.85)" }}>
                  <span style={{ color: C.green, fontWeight: 900 }}>✓</span>{f}
                </li>
              ))}
            </ul>
            <button onClick={() => subscribeAI()} disabled={loading !== null} style={{
              width: "100%", padding: "13px 0", borderRadius: 12, fontWeight: 800, fontSize: 14, fontFamily: "inherit",
              cursor: loading ? "not-allowed" : "pointer", background: C.white, color: C.navyDark, border: "none",
            }}>
              {loading === "ai" ? "Loading..." : "Subscribe — AI Receptionist →"}
            </button>
            {aiError && <div style={{ color: "#f87171", fontSize: 12, marginTop: 10 }}>⚠ {aiError}</div>}
          </div>

          {TIERS.map((t, i) => {
            const active = agents >= t.min && agents <= t.max;
            return (
              <div key={i} onClick={() => setAgents(t.min)} style={{
                background: C.white, borderRadius: 20, padding: "30px 26px", cursor: "pointer", position: "relative",
                display: "flex", flexDirection: "column",
                border: `2px solid ${active ? C.blue : C.border}`,
                boxShadow: active ? `0 12px 40px ${C.blue}30` : "0 8px 30px rgba(15,30,48,0.08)",
                transition: "all 0.2s",
              }}>
                {t.popular && (
                  <div style={{ position: "absolute", top: 18, right: 18, background: C.blue, color: C.white, borderRadius: 20, padding: "3px 12px", fontSize: 10, fontWeight: 800, letterSpacing: 1 }}>POPULAR</div>
                )}
                <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>{t.label.toUpperCase()}</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 44, fontWeight: 900, color: C.navy }}>{money(t.price)}</div>
                <div style={{ color: C.muted, fontSize: 13, marginBottom: 12 }}>per agent / month</div>
                <div style={{ display: "inline-block", background: `${C.blue}12`, color: C.navy, borderRadius: 8, padding: "5px 10px", fontSize: 13, fontWeight: 700, marginBottom: 14 }}>
                  Only {hourly(t.price)} per hour
                </div>
                <div style={{ color: C.blue, fontSize: 13, fontWeight: 700, flex: 1, marginBottom: 20 }}>{t.note}</div>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    // Si el cliente ya eligió una cantidad dentro de este nivel, la usamos; si no, el mínimo del nivel
                    const qty = active ? agents : t.min;
                    setAgents(qty);
                    subscribeNow(qty, `tier-${i}`);
                  }}
                  disabled={loading !== null}
                  style={{
                    width: "100%", padding: "13px 0", borderRadius: 12, fontWeight: 800, fontSize: 14, fontFamily: "inherit",
                    cursor: loading ? "not-allowed" : "pointer",
                    background: t.popular ? C.blue : C.white,
                    color: t.popular ? C.white : C.navy,
                    border: t.popular ? "none" : `1.5px solid ${C.navy}`,
                  }}>
                  {loading === `tier-${i}` ? "Loading..." : `Subscribe — ${active ? agents : t.min} ${(active ? agents : t.min) === 1 ? "agent" : "agents"} →`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <p style={{ textAlign: "center", color: C.muted, fontSize: 13, marginTop: 20, padding: "0 24px" }}>
        Each agent works 40 hours a week (about {Math.round(HOURS_PER_MONTH)} hours a month) dedicated only to your business.
      </p>
      <p style={{ textAlign: "center", fontSize: 14, marginTop: 10, padding: "0 24px" }}>
        Need 24/7 coverage, custom hours or a large team? <a href="/contact?quote=1" style={{ color: C.blue, fontWeight: 700 }}>Get a free custom quote →</a>
      </p>

      {/* MESSAGE ANSWERING */}
      <section id="messages" style={{ padding: "56px 24px 0" }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          <div style={{ background: C.white, border: `2px solid ${C.border}`, borderRadius: 20, padding: "30px 26px", display: "flex", flexDirection: "column", boxShadow: "0 8px 30px rgba(15,30,48,0.08)" }}>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>NEW · MESSAGE ANSWERING</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 44, fontWeight: 900, color: C.navy }}>{money(MESSAGE_PLAN.price)}</div>
            <div style={{ color: C.muted, fontSize: 13, marginBottom: 12 }}>per month · {MESSAGE_PLAN.included} conversations included</div>
            {new Date().getMonth() === 11 && (
              <div style={{ display: "inline-block", alignSelf: "flex-start", background: "#dcfce7", color: "#15803d", borderRadius: 8, padding: "6px 10px", fontSize: 13, fontWeight: 800, marginBottom: 14 }}>
                December only: 10% off your first month ({money(MESSAGE_PLAN.price * 0.9)})
              </div>
            )}
            <p style={{ color: C.text, fontSize: 14, lineHeight: 1.65, marginBottom: 14 }}>
              We answer your customers' messages for you, so no email, chat or text goes unanswered.
            </p>
            <ul style={{ listStyle: "none", flex: 1, marginBottom: 20 }}>
              {MESSAGE_PLAN.features.map(f => (
                <li key={f} style={{ display: "flex", gap: 8, fontSize: 13, lineHeight: 1.5, marginBottom: 8, color: C.text }}>
                  <span style={{ color: C.green, fontWeight: 900 }}>✓</span>{f}
                </li>
              ))}
            </ul>
            <button onClick={() => subscribeAI("messages")} disabled={loading !== null} style={{
              width: "100%", padding: "13px 0", borderRadius: 12, fontWeight: 800, fontSize: 14, fontFamily: "inherit",
              cursor: loading ? "not-allowed" : "pointer", background: C.white, color: C.navy, border: `1.5px solid ${C.navy}`,
            }}>
              {loading === "messages" ? "Loading..." : "Subscribe — Message Answering →"}
            </button>
            {msgError && <div style={{ color: "#dc2626", fontSize: 12, marginTop: 10 }}>⚠ {msgError}</div>}
          </div>
          <div style={{ background: "linear-gradient(160deg, #b91c1c, #7f1d1d)", color: C.white, borderRadius: 20, padding: "30px 26px", display: "flex", flexDirection: "column", border: "2px solid #15803d" }}>
            <div style={{ color: "#fecaca", fontSize: 11, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>CHRISTMAS PROMO</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 26, fontWeight: 900, lineHeight: 1.2, marginBottom: 12 }}>
              Add message answering to any agent plan for only {money(XMAS_MESSAGES_ADDON)}/month per agent
            </div>
            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: 14, lineHeight: 1.65, flex: 1, marginBottom: 20 }}>
              Hire dedicated agents for your calls and they'll also answer your emails, chats, texts and social media messages,
              in English and Spanish. Just {money(XMAS_MESSAGES_ADDON)} extra per month for each agent you hire.
            </p>
            <a href="/contact?plan=messages-xmas" style={{ display: "block", textAlign: "center", padding: "13px 0", borderRadius: 12, fontWeight: 800, fontSize: 14, textDecoration: "none", background: C.white, color: "#7f1d1d" }}>
              Claim the Christmas promo →
            </a>
          </div>
        </div>
      </section>

      {/* CALCULATOR */}
      <section style={{ padding: "44px 24px 0" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", background: C.navyDark, borderRadius: 24, padding: "40px 24px", color: C.white, textAlign: "center" }}>
          <div style={{ ...eyebrow, color: C.sky }}>BUILD YOUR TEAM</div>
          <h2 style={{ ...h2, color: C.white, marginBottom: 28 }}>How many agents do you need?</h2>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 28 }}>
            <button onClick={() => changeAgents(-1)} aria-label="Remove agent" style={stepBtn}>−</button>
            <div style={{ minWidth: 110 }}>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 56, fontWeight: 900, lineHeight: 1 }}>{agents}</div>
              <div style={{ color: C.light, fontSize: 13, marginTop: 6 }}>{agents === 1 ? "agent" : "agents"}</div>
            </div>
            <button onClick={() => changeAgents(1)} aria-label="Add agent" style={stepBtn}>+</button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 28 }}>
            {[
              { label: "Per agent", value: money(perAgent) },
              { label: "Per hour", value: hourly(perAgent) },
              { label: "Monthly total", value: money(total) },
              { label: "Coverage", value: `${weeklyHours} hrs/week` },
            ].map((b, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 14, padding: "16px 12px" }}>
                <div style={{ color: C.light, fontSize: 12, marginBottom: 6 }}>{b.label}</div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{b.value}</div>
              </div>
            ))}
          </div>

          <div style={{ minHeight: 22, marginBottom: 24, fontSize: 14, fontWeight: 700, color: C.sky }}>
            {savings > 0 && <>You save {money(savings)} every month. </>}
            {agents >= 5 && <>Enough agents for 24/7 coverage.</>}
          </div>

          <button onClick={startTrial} disabled={loading !== null} style={{
            width: "100%", maxWidth: 420, background: C.blue, color: C.white, border: "none", borderRadius: 12,
            padding: "16px 0", fontWeight: 900, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif",
            boxShadow: `0 0 40px ${C.blue}40`,
          }}>
            {loading === "trial" ? "Loading..." : "Start My Free Week →"}
          </button>
          <div style={{ marginTop: 14 }}>
            <button onClick={() => subscribeNow(agents, "calc")} disabled={loading !== null} style={{
              background: "none", border: "none", color: "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: 600,
              textDecoration: "underline", cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
            }}>
              {loading === "calc" ? "Loading..." : "Ready to go? Subscribe now"}
            </button>
          </div>
          {checkoutError && <div style={{ color: "#f87171", fontSize: 13, marginTop: 10 }}>⚠ {checkoutError}</div>}
          <div style={{ color: C.light, fontSize: 12, marginTop: 18 }}>First week on us · Training included · Nothing charged until day 8</div>
          <div style={{ color: C.light, fontSize: 11, marginTop: 8 }}>
            By continuing you agree to our <a href="/terms" style={{ color: C.sky }}>Terms</a> and <a href="/privacy" style={{ color: C.sky }}>Privacy Policy</a>.
          </div>
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section style={{ padding: "90px 24px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={eyebrow}>WHAT'S INCLUDED</div>
            <h2 style={{ ...h2, color: C.navy }}>
              Everything you get with <span style={{ fontStyle: "italic", color: C.blue }}>every agent</span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16 }}>
            {INCLUDED.map((f, i) => (
              <div key={i} style={{ background: C.offWhite, border: `1px solid ${C.border}`, borderRadius: 16, padding: "24px 22px" }}>
                <IconBadge name={f.icon} />
                <div style={{ fontWeight: 800, fontSize: 15, color: C.navy, marginBottom: 6 }}>{f.title}</div>
                <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: "90px 24px", background: C.offWhite }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={eyebrow}>HOW IT WORKS</div>
            <h2 style={{ ...h2, color: C.navy }}>
              Try it free, <span style={{ fontStyle: "italic", color: C.blue }}>then decide</span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16 }}>
            {[
              { n: "01", title: "Free launch week", desc: "We onboard and train your agent on your business, with mock calls and supervised live calls. The next Monday they answer on their own." },
              { n: "02", title: "Setup & first month", desc: "Happy with the results? Pay a one-time setup fee and your first month to keep your agent." },
              { n: "03", title: "Grow your team", desc: "Add agents as your business grows. Your price per agent drops automatically." },
            ].map((s, i) => (
              <div key={i} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 18, padding: "30px 26px" }}>
                <div style={{ color: C.blue, fontSize: 10, fontWeight: 800, letterSpacing: 1.5, marginBottom: 12 }}>STEP {s.n}</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700, color: C.navy, marginBottom: 10 }}>{s.title}</div>
                <div style={{ color: C.muted, fontSize: 14, lineHeight: 1.7 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "90px 24px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={eyebrow}>FAQ</div>
            <h2 style={{ ...h2, color: C.navy }}>Questions? <span style={{ fontStyle: "italic", color: C.blue }}>Answers.</span></h2>
          </div>
          {FAQ.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                <button onClick={() => setOpenFaq(open ? null : i)} style={{
                  width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16,
                  background: "none", border: "none", padding: "20px 0", cursor: "pointer", textAlign: "left",
                  fontFamily: "inherit", fontSize: 16, fontWeight: 700, color: C.navy,
                }}>
                  {f.q}
                  <span style={{ color: C.blue, fontSize: 22, transition: "transform 0.2s", transform: open ? "rotate(45deg)" : "none" }}>+</span>
                </button>
                {open && <div style={{ color: C.muted, fontSize: 14, lineHeight: 1.7, paddingBottom: 20 }}>{f.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* NOT READY YET */}
      <section style={{ padding: "72px 24px", background: C.offWhite }}>
        <div style={{ maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ ...h2, fontSize: "clamp(24px, 3.5vw, 32px)", color: C.navy, marginBottom: 10 }}>Not ready yet?</h2>
          <p style={{ color: C.muted, fontSize: 15, marginBottom: 24 }}>Leave your email and we'll send you more information.</p>
          {!emailSaved ? (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleNotify()} placeholder="your@email.com"
                style={{ flex: 1, minWidth: 200, background: C.white, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, padding: "13px 16px", fontSize: 14, outline: "none", fontFamily: "inherit" }} />
              <button onClick={handleNotify} disabled={saving} style={{
                background: C.navy, color: C.white, border: "none", borderRadius: 10, padding: "13px 22px",
                fontWeight: 800, fontSize: 14, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
              }}>
                {saving ? "Sending..." : "Send me info →"}
              </button>
              {emailError && <div style={{ width: "100%", color: "#dc2626", fontSize: 13, textAlign: "left" }}>⚠ {emailError}</div>}
            </div>
          ) : (
            <div style={{ color: C.green, fontWeight: 800 }}>✓ Got it! We'll be in touch soon.</div>
          )}
        </div>
      </section>

      <ContactChatButton />
      <ChatWidget bubble={false} />

      {/* FOOTER */}
      <footer style={{ background: C.navyDark, padding: "28px 24px", textAlign: "center", color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
        © 2026 CallByDani · All rights reserved
        <div style={{ marginTop: 8, display: "flex", gap: 18, justifyContent: "center" }}>
          <a href="/privacy" style={{ color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Privacy</a>
          <a href="/terms" style={{ color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Terms</a>
        </div>
      </footer>
    </div>
  );
}
