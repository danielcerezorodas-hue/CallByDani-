"use client";

// Prepara gtag y cuenta los clics en enlaces tel: al 855, en todo el sitio.
// El <Script> de gtag.js está en layout.js; las dos cosas solo se cargan si NEXT_PUBLIC_GOOGLE_ADS_ID tiene valor.
import { useEffect } from "react";
import { ADS_PHONE_DIGITS, initGtag, trackConversion } from "../ads";

export default function GoogleAds() {
  useEffect(() => {
    initGtag();

    // Un solo listener para todo el sitio: sirve para cualquier botón o enlace tel:, en cualquier página
    function onClick(e) {
      const link = e.target.closest?.('a[href^="tel:"]');
      if (!link) return;
      const digits = link.getAttribute("href").replace(/\D/g, "");
      if (digits.endsWith(ADS_PHONE_DIGITS)) trackConversion("call");
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
