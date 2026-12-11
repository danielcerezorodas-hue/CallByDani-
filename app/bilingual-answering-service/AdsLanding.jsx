"use client";

// Landing de Google Ads, pensada primero para móvil: el objetivo es que llamen al 855 o dejen sus datos.
// Mismos colores y fuentes que la landing principal. Si cambian precios, cámbialos también en /pricing y Stripe.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveLead, isValidEmail } from "../leads";
import ChatWidget from "../components/ChatWidget";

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

const PHONE = "+18556846989";
const PHONE_LABEL = "(855) 684-6989";

// Íconos de línea (SVG) en lugar de emojis: se ven igual en todos los teléfonos.
const ICONS = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z",
  calendar: "M3 5h18v16H3zM16 3v4M8 3v4M3 10h18",
  target: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  clipboard: "M9 3h6v3H9zM6 5h12v16H6zM9 11h6M9 15h6",
  gift: "M3 8h18v4H3zM5 12h14v9H5zM12 8v13M12 8S10 3 7.5 4 9 8 12 8zM12 8s2-5 4.5-4S15 8 12 8z",
  pin: "M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  alert: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 7v6M12 16.5v.5",
  chevron: "M6 9l6 6 6-6",
};

function Icon({ name, size = 22, color = "currentColor", stroke = 2 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", display: "block" }}>
      <path d={ICONS[name]} />
    </svg>
  );
}

const BENEFITS = [
  { icon: "globe", title: "English & Spanish", desc: "Every caller is answered in the language they're most comfortable with." },
  { icon: "calendar", title: "Appointments booked", desc: "Consultations, service visits and showings go straight onto your calendar." },
  { icon: "target", title: "Leads captured", desc: "Name, number and what they need, so you only call back the ones ready to buy." },
  { icon: "clipboard", title: "Every call summarized", desc: "Recordings and a summary of each call, sent to your email or WhatsApp." },
];

const FAQ = [
  { q: "Does Spanish cost extra?", a: "No. Every plan is bilingual: your callers are answered in English or Spanish at the same price." },
  { q: "Are your agents real people?", a: "With the Dedicated Agent plan, a real bilingual person answers your calls 8 hours a day, Monday to Friday, and our AI receptionist covers the rest. With the AI Receptionist plan, our AI answers 24/7, and if a caller wants a person it takes their details so you can call them back." },
  { q: "Where are your agents?", a: "Our agents are a trained bilingual team in Guatemala, managed by CallByDani from Wilmington, North Carolina." },
  { q: "How do I get started?", a: "Leave your details or call us. We learn how your business works, set up how calls should be answered, and you forward your calls to us." },
];

const BUSINESS_TYPES = [
  "Auto Dealer", "Plumbing / HVAC", "Law Firm", "Real Estate", "Medical / Dental",
  "Restaurant", "Executive / CEO", "E-commerce", "Construction", "Insurance", "Other",
];

const FONTS = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&display=swap";

export default function AdsLanding() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", email: "", phone: "", businessType: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm(p => ({ ...p, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.trim() || !form.businessType) {
      setError("Please fill in your name, email and business type.");
      return;
    }
    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email.");
      return;
    }
    setSending(true);
    setError("");
    const err = await saveLead({
      email: form.email.trim().toLowerCase(),
      first_name: form.firstName.trim(),
      phone: form.phone.trim(),
      sector: form.businessType,
      source: "ads_landing",
    });
    if (err) {
      setError("Something went wrong. Please try again, or call us.");
      setSending(false);
    } else {
      // /thank-you cuenta la conversión de Google Ads
      router.push("/thank-you");
    }
  }

  const eyebrow = { color: C.blue, fontSize: 11, fontWeight: 800, letterSpacing: 2, marginBottom: 10 };
  const h2 = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px, 6vw, 38px)", fontWeight: 900, lineHeight: 1.15 };
  const input = {
    width: "100%", background: C.white, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text,
    padding: "14px 14px", fontSize: 16, outline: "none", fontFamily: "inherit",
  };
  const label = { display: "block", color: C.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, marginBottom: 6 };

  return (
    <div style={{ background: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", color: C.text, overflowX: "hidden" }}>
      <link href={FONTS} rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        .call-bar { display: flex; }
        .nav-call-label { display: none; }
        .faq summary::-webkit-details-marker { display: none; }
        .faq[open] .faq-chevron { transform: rotate(180deg); }
        .faq-chevron { transition: transform 0.2s; }
        @media (min-width: 720px) {
          .call-bar { display: none; }
          .nav-call-label { display: inline; }
          .page-pad-bottom { padding-bottom: 0 !important; }
        }
      `}</style>

      <div className="page-pad-bottom" style={{ paddingBottom: 76 }}>
        {/* TOP BAR */}
        <nav style={{ background: C.navyDark, padding: "0 20px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="phone" size={18} color={C.white} /></div>
            <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 900, fontSize: 19, color: C.white }}>CallByDani</span>
          </a>
          <a href={`tel:${PHONE}`} aria-label={`Call ${PHONE_LABEL}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.blue, color: C.white, borderRadius: 10, padding: "9px 14px", fontWeight: 800, fontSize: 14, textDecoration: "none" }}>
            <Icon name="phone" size={16} /> <span className="nav-call-label">{PHONE_LABEL}</span>
          </a>
        </nav>

        {/* HERO */}
        <section style={{ background: `linear-gradient(160deg, ${C.navyDark} 0%, ${C.navyLight} 100%)`, padding: "48px 20px 56px", textAlign: "center" }}>
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div style={{ ...eyebrow, color: C.sky }}>ENGLISH & SPANISH · FOR US BUSINESSES</div>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(34px, 8vw, 56px)", fontWeight: 900, color: C.white, lineHeight: 1.1, marginBottom: 18 }}>
              Bilingual call answering<br />
              <span style={{ fontStyle: "italic", color: C.sky }}>for your business.</span>
            </h1>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "clamp(16px, 2.5vw, 18px)", lineHeight: 1.6, marginBottom: 30 }}>
              Never miss a customer because of the language they speak. We answer your calls in English and Spanish,
              book appointments and capture every lead.
            </p>

            <a href={`tel:${PHONE}`} style={{
              display: "block", maxWidth: 420, margin: "0 auto", background: C.blue, color: C.white, borderRadius: 16,
              padding: "18px 20px", textDecoration: "none", boxShadow: `0 0 40px ${C.blue}55`,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1, opacity: 0.9, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><Icon name="phone" size={14} /> TAP TO CALL</div>
              <div style={{ fontSize: "clamp(26px, 7vw, 32px)", fontWeight: 900, marginTop: 4 }}>{PHONE_LABEL}</div>
            </a>
            <a href="#get-started" style={{ display: "inline-block", marginTop: 18, color: "rgba(255,255,255,0.8)", fontSize: 15, fontWeight: 600 }}>
              Or leave your details and we'll call you →
            </a>
          </div>
        </section>

        {/* CALL OUR AI NOW */}
        <section style={{ padding: "56px 20px", background: C.offWhite }}>
          <div style={{ maxWidth: 680, margin: "0 auto", background: C.navyDark, color: C.white, borderRadius: 22, padding: "34px 24px", textAlign: "center" }}>
            <div style={{ ...eyebrow, color: C.sky }}>TRY IT YOURSELF</div>
            <h2 style={{ ...h2, color: C.white, marginBottom: 14 }}>
              Call our AI <span style={{ fontStyle: "italic", color: C.sky }}>now</span>
            </h2>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 16, lineHeight: 1.65, marginBottom: 22 }}>
              Our own line is answered by the same AI receptionist your customers would talk to.
              Call {PHONE_LABEL}, pick English or Spanish, and ask it anything: pricing, how the free week works, or which plan fits you.
              Prefer a person? Just ask, and it connects you with our team or takes your details so we call you back.
            </p>
            <a href={`tel:${PHONE}`} style={{ display: "inline-flex", alignItems: "center", gap: 10, background: C.white, color: C.navyDark, borderRadius: 12, padding: "15px 26px", fontWeight: 900, fontSize: 17, textDecoration: "none" }}>
              <Icon name="phone" size={18} /> Call the AI · {PHONE_LABEL}
            </a>
          </div>
        </section>

        {/* BENEFITS */}
        <section style={{ padding: "56px 20px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 30 }}>
              <div style={eyebrow}>WHAT YOU GET</div>
              <h2 style={{ ...h2, color: C.navy }}>Every call answered, <span style={{ fontStyle: "italic", color: C.blue }}>in both languages</span></h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              {BENEFITS.map(b => (
                <div key={b.title} style={{ background: C.offWhite, border: `1px solid ${C.border}`, borderRadius: 16, padding: "20px 20px" }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: C.navyDark, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                    <Icon name={b.icon} color={C.sky} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, marginBottom: 6 }}>{b.title}</div>
                  <div style={{ color: C.muted, fontSize: 14, lineHeight: 1.6 }}>{b.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section style={{ padding: "56px 20px", background: C.navyDark, color: C.white }}>
          <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 28, alignItems: "center" }}>
            <div style={{ flex: "1 1 220px", display: "flex", justifyContent: "center" }}>
              <figure style={{ margin: 0, width: "100%", maxWidth: 260, textAlign: "center" }}>
                <img src="/team/founder.jpg" alt="Daniel Cerezo, founder of CallByDani" width={900} height={1195} loading="lazy"
                  style={{ width: "100%", height: "auto", display: "block", borderRadius: 18, border: "1px solid rgba(255,255,255,0.12)" }} />
                <figcaption style={{ marginTop: 10 }}>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>Daniel Cerezo</div>
                  <div style={{ color: C.light, fontSize: 13 }}>Founder, CallByDani</div>
                </figcaption>
              </figure>
            </div>
            <div style={{ flex: "999 1 320px", minWidth: 0 }}>
              <div style={{ ...eyebrow, color: C.sky }}>WHO WE ARE</div>
              <h2 style={{ ...h2, color: C.white, marginBottom: 14 }}>A real team behind <span style={{ fontStyle: "italic", color: C.sky }}>every call</span></h2>
              <p style={{ color: "rgba(255,255,255,0.78)", fontSize: 16, lineHeight: 1.65, marginBottom: 12 }}>
                CallByDani is run by Daniel Cerezo from Wilmington, North Carolina. Our bilingual agents are a trained team in Guatemala
                who answer as if they worked inside your business, in English or Spanish.
              </p>
              <p style={{ color: "rgba(255,255,255,0.78)", fontSize: 16, lineHeight: 1.65, marginBottom: 16 }}>
                We started CallByDani to help US business owners grow, uniting the US and Guatemala to work together.
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.light, fontSize: 14 }}>
                <Icon name="pin" size={16} color={C.sky} /> CBD Business Solutions LLC · Wilmington, NC
              </div>
            </div>
          </div>
          <figure style={{ maxWidth: 760, margin: "32px auto 0" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <img src="/team/team-portrait.jpg" alt="Members of the CallByDani team" width={900} height={1200} loading="lazy"
                style={{ flex: "1 1 160px", minWidth: 0, height: 260, objectFit: "cover", borderRadius: 18, border: "1px solid rgba(255,255,255,0.12)" }} />
              <img src="/team/team-lake.jpg" alt="The CallByDani team in Guatemala" width={1200} height={540} loading="lazy"
                style={{ flex: "3 1 300px", minWidth: 0, height: 260, objectFit: "cover", borderRadius: 18, border: "1px solid rgba(255,255,255,0.12)" }} />
            </div>
            <figcaption style={{ color: C.light, fontSize: 13, textAlign: "center", marginTop: 10 }}>Our team in Guatemala</figcaption>
          </figure>
        </section>

        {/* PRICING SUMMARY */}
        <section style={{ padding: "56px 20px", background: C.offWhite }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 30 }}>
              <div style={eyebrow}>SIMPLE PRICING</div>
              <h2 style={{ ...h2, color: C.navy }}>Two ways to <span style={{ fontStyle: "italic", color: C.blue }}>never miss a call</span></h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
              <div style={{ background: C.navyDark, color: C.white, borderRadius: 20, padding: "28px 24px" }}>
                <div style={{ color: C.sky, fontSize: 11, fontWeight: 800, letterSpacing: 1.5, marginBottom: 8 }}>AI RECEPTIONIST</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 42, fontWeight: 900 }}>$197<span style={{ fontSize: 16, fontWeight: 600, color: C.light }}> /month</span></div>
                <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, lineHeight: 1.6, marginTop: 10 }}>
                  Answers 24/7 in English and Spanish, nights, weekends and holidays included. 600 minutes included.
                </p>
              </div>
              <div style={{ background: C.white, border: `2px solid ${C.blue}`, borderRadius: 20, padding: "28px 24px" }}>
                <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1.5, marginBottom: 8 }}>DEDICATED BILINGUAL AGENT</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 42, fontWeight: 900, color: C.navy }}>
                  $1,997<span style={{ fontSize: 16, fontWeight: 600, color: C.muted }}> /month</span>
                </div>
                <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.6, marginTop: 10 }}>
                  A real person who works only for your business, 8 hours a day, Monday to Friday. Unlimited calls during their shift.
                  With 2–3 agents it's $1,697 per agent, and $1,550 per agent with 4 or more.
                </p>
              </div>
            </div>
            <p style={{ textAlign: "center", marginTop: 18, fontSize: 14 }}>
              <a href="/pricing" style={{ color: C.blue, fontWeight: 700 }}>See full pricing →</a>
            </p>
          </div>
        </section>

        {/* FREE WEEK */}
        <section style={{ padding: "56px 20px" }}>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center", border: `2px dashed ${C.blue}`, borderRadius: 22, padding: "32px 22px" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}><Icon name="gift" size={34} color={C.blue} /></div>
            <h2 style={{ ...h2, color: C.navy, marginBottom: 12 }}>Your first week <span style={{ fontStyle: "italic", color: C.blue }}>is on us</span></h2>
            <p style={{ color: C.muted, fontSize: 16, lineHeight: 1.65 }}>
              With a dedicated agent plan, your first week is a free launch week: onboarding, training with mock calls, supervised live calls
              and feedback, so on the next Monday your agent answers your calls on their own. Not for you? Let us know before then and you're never charged.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section style={{ padding: "0 20px 56px" }}>
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={eyebrow}>QUESTIONS</div>
              <h2 style={{ ...h2, color: C.navy }}>Before you <span style={{ fontStyle: "italic", color: C.blue }}>ask</span></h2>
            </div>
            {FAQ.map(f => (
              <details key={f.q} className="faq" style={{ borderBottom: `1px solid ${C.border}` }}>
                <summary style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "18px 2px", cursor: "pointer", fontWeight: 800, fontSize: 16, color: C.navy, listStyle: "none" }}>
                  {f.q}
                  <span className="faq-chevron" style={{ color: C.blue }}><Icon name="chevron" size={20} /></span>
                </summary>
                <p style={{ color: C.muted, fontSize: 15, lineHeight: 1.65, padding: "0 2px 18px" }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CONTACT FORM */}
        <section id="get-started" style={{ padding: "56px 20px 64px", background: `linear-gradient(160deg, ${C.navyDark} 0%, ${C.navyLight} 100%)` }}>
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ ...eyebrow, color: C.sky }}>GET STARTED</div>
              <h2 style={{ ...h2, color: C.white, marginBottom: 10 }}>We'll call you within 24 hours</h2>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 15 }}>No commitment. ¿Prefiere español? Con gusto.</p>
            </div>
            <form onSubmit={handleSubmit} noValidate style={{ background: C.white, borderRadius: 20, padding: "26px 20px" }}>
              <div style={{ marginBottom: 14 }}>
                <label style={label} htmlFor="ads-name">FIRST NAME *</label>
                <input id="ads-name" autoComplete="given-name" value={form.firstName} onChange={e => update("firstName", e.target.value)} placeholder="John" style={input} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={label} htmlFor="ads-email">EMAIL *</label>
                <input id="ads-email" type="email" autoComplete="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="john@company.com" style={input} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={label} htmlFor="ads-phone">PHONE</label>
                <input id="ads-phone" type="tel" autoComplete="tel" value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="(832) 000-0000" style={input} />
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={label} htmlFor="ads-type">BUSINESS TYPE *</label>
                <select id="ads-type" value={form.businessType} onChange={e => update("businessType", e.target.value)}
                  style={{ ...input, color: form.businessType ? C.text : C.light, appearance: "none" }}>
                  <option value="">Select your industry...</option>
                  {BUSINESS_TYPES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              {error && <div role="alert" style={{ color: "#dc2626", fontSize: 14, marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}><Icon name="alert" size={16} /> {error}</div>}
              <button type="submit" disabled={sending} style={{
                width: "100%", padding: "16px 0", background: C.navy, color: C.white, border: "none", borderRadius: 12,
                fontWeight: 900, fontSize: 16, cursor: sending ? "not-allowed" : "pointer", fontFamily: "inherit",
              }}>
                {sending ? "Sending..." : "Get My Free Week →"}
              </button>
              <div style={{ color: C.muted, fontSize: 12, textAlign: "center", marginTop: 12 }}>
                By sending you agree to our <a href="/privacy" style={{ color: C.blue }}>Privacy Policy</a>.
              </div>
            </form>
          </div>
        </section>

        {/* FOOTER */}
        <footer style={{ background: C.navyDark, padding: "24px 20px", textAlign: "center", color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
          © 2026 CallByDani · All rights reserved
          <div style={{ marginTop: 8, display: "flex", gap: 18, justifyContent: "center" }}>
            <a href="/privacy" style={{ color: "rgba(255,255,255,0.55)", textDecoration: "none" }}>Privacy</a>
            <a href="/terms" style={{ color: "rgba(255,255,255,0.55)", textDecoration: "none" }}>Terms</a>
          </div>
        </footer>
      </div>

      {/* Barra fija para llamar (solo móvil) */}
      <a href={`tel:${PHONE}`} className="call-bar" style={{
        position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 50, alignItems: "center", justifyContent: "center", gap: 10,
        background: C.blue, color: C.white, borderRadius: 14, padding: "16px 0", fontWeight: 900, fontSize: 17,
        textDecoration: "none", boxShadow: "0 8px 30px rgba(15,30,48,0.35)",
      }}>
        <Icon name="phone" size={18} /> Call now · {PHONE_LABEL}
      </a>
      <ChatWidget mobileBottom={84} />
    </div>
  );
}
