// Welcome email sent to a new lead (HTML + plain text).
// Table layout with inline styles only, so it renders in Gmail and Outlook.
// Links use www: the bare domain redirects, and some email clients don't follow redirects for images.
import { escapeHtml } from "../notify";

const SITE = "https://www.callbydani.com";
const IMAGE_URL = `${SITE}/email/welcome.png`; // 1200x1400 (2x), shown at 600x700
const PRICING_URL = `${SITE}/pricing`;
const PHONE_LABEL = "(855) 684-6989";
const PHONE_TEL = "+18556846989";

const NAVY = "#0B1F3A";
const SKY = "#38BDF8";
const FONT = "Arial, Helvetica, sans-serif";

export const WELCOME_SUBJECT = "Welcome to CallByDani — your free week starts here";

export function buildWelcomeEmail(lead) {
  const firstName = String(lead.first_name || "").trim();
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  const intro = "Thanks for your interest in CallByDani.";
  const next = "We'll call you within 24 hours to set up your free week.";
  const imageAlt = "Every call answered, in English and Spanish";
  const spanish = "¿Prefiere español? Responda a este correo y le atendemos en español.";
  const footer = `CallByDani · ${PHONE_LABEL} · callbydani.com · Wilmington, NC`;

  const text = [
    greeting,
    "",
    `${intro} ${next}`,
    "",
    `${imageAlt}.`,
    "",
    `Start my free week: ${PRICING_URL}`,
    "",
    spanish,
    "",
    "--",
    footer,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(WELCOME_SUBJECT)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F1F5F9;">
  <tr>
    <td align="center" style="padding:24px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#FFFFFF;border-collapse:collapse;">
        <tr>
          <td style="background-color:${NAVY};padding:20px 32px;font-family:${FONT};font-size:22px;font-weight:bold;color:#FFFFFF;">
            CallBy<span style="color:${SKY};">Dani</span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 32px 24px 32px;font-family:${FONT};color:${NAVY};">
            <p style="margin:0 0 16px 0;font-size:18px;font-weight:bold;line-height:26px;">${escapeHtml(greeting)}</p>
            <p style="margin:0;font-size:16px;line-height:24px;color:#334155;">${escapeHtml(intro)} ${escapeHtml(next)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:0;line-height:0;font-size:0;">
            <img src="${IMAGE_URL}" width="600" height="700" alt="${escapeHtml(imageAlt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;font-family:${FONT};font-size:16px;color:${NAVY};">
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:32px 32px 8px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" bgcolor="${SKY}" style="background-color:${SKY};border-radius:8px;">
                  <a href="${PRICING_URL}" target="_blank" style="display:inline-block;padding:14px 32px;font-family:${FONT};font-size:16px;font-weight:bold;color:${NAVY};text-decoration:none;border-radius:8px;">Start my free week</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:16px 32px 32px 32px;font-family:${FONT};font-size:15px;line-height:22px;font-style:italic;color:#475569;">
            ${escapeHtml(spanish)}
          </td>
        </tr>
        <tr>
          <td align="center" style="background-color:${NAVY};padding:20px 32px;font-family:${FONT};font-size:13px;line-height:20px;color:#CBD5E1;">
            CallByDani · <a href="tel:${PHONE_TEL}" style="color:${SKY};text-decoration:none;">${PHONE_LABEL}</a> · <a href="${SITE}" target="_blank" style="color:${SKY};text-decoration:none;">callbydani.com</a> · Wilmington, NC
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;

  return { subject: WELCOME_SUBJECT, text, html };
}
