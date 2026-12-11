// Página "About us": quiénes somos, con la foto del fundador y del equipo en Guatemala.
import ChatWidget, { ContactChatButton } from "../components/ChatWidget";

export const metadata = {
  title: "About us · CallByDani",
  description: "Meet the team behind CallByDani: a bilingual call center run from Wilmington, NC, with trained agents in Guatemala.",
};

const C = {
  navyDark: "#0f1e30",
  navy: "#1a2e4a",
  blue: "#0ea5e9",
  sky: "#7dd3fc",
  text: "#1e293b",
  muted: "#64748b",
  light: "#94a3b8",
  border: "#e2e8f0",
  bg: "#f8fafc",
  white: "#ffffff",
};

const VALUES = [
  { title: "Real people", desc: "Your calls are answered by trained bilingual agents, not a call tree. They learn your business before they answer on their own." },
  { title: "Trained on your business", desc: "Every agent goes through a launch week with your policies, your processes and practice calls before going live." },
  { title: "Two countries, one team", desc: "We're based in Wilmington, NC, and our agents work from Guatemala. We started CallByDani to help US businesses grow by working together." },
];

const photo = { width: "100%", display: "block", borderRadius: 18, objectFit: "cover" };

export default function AboutPage() {
  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", color: C.text }}>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&display=swap" rel="stylesheet" />

      <nav style={{ background: C.navyDark, padding: "0 16px", height: 60, display: "flex", alignItems: "center" }}>
        <div style={{ maxWidth: 960, width: "100%", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <span style={{ width: 32, height: 32, borderRadius: 9, background: C.blue, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>☎</span>
            <span style={{ fontWeight: 900, fontSize: 18, color: C.white }}>CallByDani</span>
          </a>
          <div style={{ display: "flex", gap: 16, fontSize: 14 }}>
            <a href="/pricing" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>Pricing</a>
            <a href="/contact" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>Contact</a>
          </div>
        </div>
      </nav>

      {/* HERO: fundador */}
      <section style={{ background: C.navyDark, color: C.white, padding: "56px 20px 64px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 36, alignItems: "center" }}>
          <div style={{ flex: "999 1 340px", minWidth: 0 }}>
            <div style={{ color: C.sky, fontSize: 12, fontWeight: 800, letterSpacing: 2, marginBottom: 12 }}>ABOUT US</div>
            <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 900, lineHeight: 1.1, margin: "0 0 18px" }}>
              A real team behind <span style={{ fontStyle: "italic", color: C.sky }}>every call</span>
            </h1>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 17, lineHeight: 1.7, margin: "0 0 14px" }}>
              CallByDani is a bilingual English and Spanish call center for US businesses. It's run by Daniel Cerezo from
              Wilmington, North Carolina, and our agents are a trained team in Guatemala who answer as if they worked inside your business.
            </p>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 17, lineHeight: 1.7, margin: 0 }}>
              We started CallByDani to help US business owners grow, uniting the US and Guatemala to work together.
            </p>
            <div style={{ color: C.light, fontSize: 14, marginTop: 20 }}>CBD Business Solutions LLC · Wilmington, NC</div>
          </div>
          <figure style={{ flex: "1 1 240px", maxWidth: 320, margin: "0 auto", textAlign: "center" }}>
            <img src="/team/founder.jpg" alt="Daniel Cerezo, founder of CallByDani" width={900} height={1195}
              style={{ ...photo, height: "auto", border: "1px solid rgba(255,255,255,0.12)" }} />
            <figcaption style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>Daniel Cerezo</div>
              <div style={{ color: C.light, fontSize: 14 }}>Founder, CallByDani</div>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* EQUIPO */}
      <section style={{ padding: "64px 20px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ color: C.blue, fontSize: 12, fontWeight: 800, letterSpacing: 2, marginBottom: 10 }}>OUR TEAM</div>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 38px)", fontWeight: 900, color: C.navy, margin: 0 }}>
              Meet the people who <span style={{ fontStyle: "italic", color: C.blue }}>answer your calls</span>
            </h2>
            <p style={{ color: C.muted, fontSize: 16, lineHeight: 1.7, maxWidth: 620, margin: "14px auto 0" }}>
              Our bilingual agents in Guatemala are trained on each client's business before they take a single call on their own.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            <img src="/team/team-portrait.jpg" alt="Members of the CallByDani team" width={900} height={1200}
              style={{ ...photo, flex: "1 1 220px", minWidth: 0, width: "auto", height: 380 }} />
            <img src="/team/team-lake.jpg" alt="The CallByDani team in Guatemala" width={1200} height={540}
              style={{ ...photo, flex: "3 1 360px", minWidth: 0, width: "auto", height: 380 }} />
          </div>
          <p style={{ color: C.muted, fontSize: 14, textAlign: "center", marginTop: 12 }}>Our team in Guatemala</p>
        </div>
      </section>

      {/* VALORES */}
      <section style={{ padding: "0 20px 72px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {VALUES.map(v => (
            <div key={v.title} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: "24px 22px", borderTop: `4px solid ${C.blue}` }}>
              <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, marginBottom: 8 }}>{v.title}</div>
              <div style={{ color: C.muted, fontSize: 14, lineHeight: 1.7 }}>{v.desc}</div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <a href="/pricing" style={{ display: "inline-block", background: C.navy, color: C.white, borderRadius: 12, padding: "15px 34px", fontWeight: 800, fontSize: 16, textDecoration: "none" }}>
            Start My Free Week →
          </a>
        </div>
      </section>

      <ContactChatButton />
      <ChatWidget bubble={false} />
    </div>
  );
}
