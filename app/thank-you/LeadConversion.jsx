"use client";

// Cuenta la conversión "lead" de Google Ads una vez cuando se abre /thank-you.
import { useEffect, useRef } from "react";
import { trackConversion } from "../ads";

export default function LeadConversion() {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackConversion("lead");
  }, []);
  return null;
}
