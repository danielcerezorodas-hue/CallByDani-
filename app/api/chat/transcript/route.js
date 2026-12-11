// Cuando el cliente cierra el chat o sale de la página, le manda al admin la conversación por correo.
// POST { lead: { first_name, email, phone }, messages: [...] } (llega por navigator.sendBeacon)
import { notifyAdmin, escapeHtml } from "../../notify";

const MAX_MESSAGES = 40;

export async function POST(req) {
  let body;
  try { body = JSON.parse(await req.text()); } catch { return new Response(null, { status: 400 }); }

  const lead = body?.lead || {};
  const email = String(lead.email || "").trim().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response(null, { status: 400 });
  const name = String(lead.first_name || "").trim().slice(0, 60) || email;
  const phone = String(lead.phone || "").trim().slice(0, 40);

  const messages = (Array.isArray(body?.messages) ? body.messages : []).slice(0, MAX_MESSAGES)
    .map(m => ({ who: m?.role === "assistant" ? "Assistant" : name, text: String(m?.content ?? "").slice(0, 1500) }))
    .filter(m => m.text.trim());
  // Sin mensajes del cliente no hay nada que contar (el aviso de lead ya llegó con /api/leads)
  if (!messages.some(m => m.who !== "Assistant")) return new Response(null, { status: 204 });

  const text = [`Website chat with ${name} (${email}${phone ? ", " + phone : ""})`, "", ...messages.map(m => `${m.who}: ${m.text}`)].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;color:#1e293b">
  <h2 style="margin:0 0 4px">💬 Website chat</h2>
  <div style="color:#64748b;margin-bottom:18px">${escapeHtml(name)} · ${escapeHtml(email)}${phone ? " · " + escapeHtml(phone) : ""}</div>
  ${messages.map(m => `<p style="margin:0 0 10px"><strong>${escapeHtml(m.who)}:</strong> ${escapeHtml(m.text).replace(/\n/g, "<br>")}</p>`).join("")}
</div>`;
  await notifyAdmin({ subject: `Website chat: ${name}`, text, html });
  return new Response(null, { status: 204 });
}
