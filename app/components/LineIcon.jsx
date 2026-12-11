// Íconos de línea (SVG) para toda la página, en lugar de emojis. Uso: <LineIcon name="phone" size={24} color="#0ea5e9" />
export const LINE_ICONS = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  calendar: "M3 5h18v16H3zM16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 17.5h2",
  target: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  message: "M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12zM8.5 10.5h7M8.5 14h4.5",
  dollar: "M12 2v20M17 6.5c-.8-1.5-2.6-2.5-5-2.5-3 0-5 1.5-5 3.8 0 5.2 10 2.6 10 8 0 2.3-2 3.7-5 3.7-2.6 0-4.5-1.1-5.3-2.8",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  trending: "M22 7l-8.5 8.5-5-5L2 17M16 7h6v6",
  check: "M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3",
  wallet: "M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5",
  car: "M3 17v-5l2-5h14l2 5v5M9 17h6M3 12h18M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z",
  scale: "M12 3v18M7 21h10M3 7h18M5 7l-3 7c0 1.7 1.3 3 3 3s3-1.3 3-3zM19 7l-3 7c0 1.7 1.3 3 3 3s3-1.3 3-3z",
  home: "M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  medical: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  briefcase: "M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18",
  sparkles: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z",
  bot: "M5 8h14v12H5zM12 8V4M9 4h6M9.5 13v1.5M14.5 13v1.5M2 13v3M22 13v3",
  clipboard: "M8 3h8v4H8zM16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2M8 12h8M8 16h5",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
  graduation: "M22 10L12 5 2 10l10 5zM6 12v5c3 2 9 2 12 0v-5M22 10v6",
  chart: "M3 3v18h18M8 17v-5M13 17V8M18 17v-8",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  mic: "M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8",
};

export default function LineIcon({ name, size = 24, color = "currentColor", stroke = 1.8, style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0, ...style }}>
      <path d={LINE_ICONS[name]} />
    </svg>
  );
}

// Ícono dentro de un cuadro redondeado, como en "What we do".
export function IconBadge({ name, dark = false, size = 44 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14,
      background: dark ? "rgba(56,189,248,0.12)" : "#0f1e30" }}>
      <LineIcon name={name} size={Math.round(size / 2)} color="#7dd3fc" stroke={2} />
    </div>
  );
}
