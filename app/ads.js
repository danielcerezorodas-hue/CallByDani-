// Google Ads: etiqueta de Google (gtag.js) y conversiones.
// Todo sale de variables NEXT_PUBLIC_ (se leen al compilar; después de cambiarlas en Vercel hay que redesplegar).
// Si NEXT_PUBLIC_GOOGLE_ADS_ID está vacío, no se carga nada y las conversiones no hacen nada.

export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";

// Una etiqueta de conversión por acción (la parte después de la "/" en el send_to de Google Ads)
export const CONVERSIONS = {
  lead: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || "",         // llega a /thank-you
  call: process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL || "",         // clic en un enlace tel: al 855
  checkout: process.env.NEXT_PUBLIC_GOOGLE_ADS_CHECKOUT_LABEL || "", // empieza el checkout de Stripe
};

// Nuestro número: cualquier enlace tel: que lo contenga cuenta como "phone click"
export const ADS_PHONE_DIGITS = "8556846989";

// Prepara window.gtag una sola vez. Se puede llamar antes de que gtag.js termine de cargar:
// los comandos esperan en dataLayer y se envían cuando carga.
export function initGtag() {
  if (!ADS_ID || typeof window === "undefined") return false;
  if (window.__adsReady) return true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", ADS_ID);
  window.__adsReady = true;
  return true;
}

// Envía una conversión. Devuelve una promesa que termina cuando Google confirma
// o a los 1000 ms, para poder esperar antes de salir de la página (por ejemplo, a Stripe).
export function trackConversion(kind) {
  const label = CONVERSIONS[kind];
  if (!label || !initGtag()) return Promise.resolve();
  return new Promise(resolve => {
    const done = () => { clearTimeout(timer); resolve(); };
    const timer = setTimeout(done, 1000);
    window.gtag("event", "conversion", {
      send_to: `${ADS_ID}/${label}`,
      event_callback: done,
    });
  });
}
