import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 18, ...props }: P) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...props,
  };
}

export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="aurum-g1" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fbe9c6" />
          <stop offset="0.45" stopColor="#e9bb72" />
          <stop offset="1" stopColor="#b97f30" />
        </linearGradient>
        <linearGradient id="aurum-g2" x1="12" y1="10" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff8e8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#e9bb72" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <path d="M20 3 35 13.2 29.6 31H10.4L5 13.2 20 3Z" fill="url(#aurum-g1)" fillOpacity="0.13" stroke="url(#aurum-g1)" strokeWidth="1.3" />
      <path d="M20 3 20 31M5 13.2h30M20 3 10.4 31M20 3l9.6 28" stroke="url(#aurum-g1)" strokeWidth="0.7" opacity="0.55" />
      <path d="M20 9.5 28.7 15.6 25.4 26h-10.8L11.3 15.6 20 9.5Z" fill="url(#aurum-g2)" fillOpacity="0.5" />
      <path d="M20 9.5V26" stroke="#fff6e4" strokeWidth="0.8" opacity="0.7" />
    </svg>
  );
}

export const ArrowUpRight = (p: P) => (
  <svg {...base(p)}><path d="M7 17 17 7M8 7h9v9" /></svg>
);

export const ArrowRight = (p: P) => (
  <svg {...base(p)}><path d="M4 12h16M14 6l6 6-6 6" /></svg>
);

export const ArrowUp = (p: P) => (
  <svg {...base(p)}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
);

export const ArrowDown = (p: P) => (
  <svg {...base(p)}><path d="M12 5v14M18 13l-6 6-6-6" /></svg>
);

export const Bell = (p: P) => (
  <svg {...base(p)}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" /><path d="M13.7 20a2 2 0 0 1-3.4 0" /></svg>
);

export const Search = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

export const Activity = (p: P) => (
  <svg {...base(p)}><path d="M3 12h4l3 8 4-16 3 8h4" /></svg>
);

export const Wallet = (p: P) => (
  <svg {...base(p)}><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5v-9Z" /><path d="M3 8h14" /><circle cx="17" cy="13" r="1.2" fill="currentColor" stroke="none" /></svg>
);

export const Chart = (p: P) => (
  <svg {...base(p)}><path d="M4 20V4M4 20h16" /><path d="M7 15l4-4 3 3 5-6" /></svg>
);

export const Bolt = (p: P) => (
  <svg {...base(p)}><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" /></svg>
);

export const Shield = (p: P) => (
  <svg {...base(p)}><path d="M12 3 20 6v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6l8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
);

export const Globe = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.8 5.6 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z" /></svg>
);

export const Layers = (p: P) => (
  <svg {...base(p)}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /><path d="m3 17.5 9 5 9-5" opacity="0.5" /></svg>
);

export const Cpu = (p: P) => (
  <svg {...base(p)}><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></svg>
);

export const Menu = (p: P) => (
  <svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);

export const X = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);

export const Check = (p: P) => (
  <svg {...base(p)}><path d="m4 12 5 5L20 6" /></svg>
);

export const Plus = (p: P) => (
  <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
);

export const Trash = (p: P) => (
  <svg {...base(p)}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg>
);

export const Logout = (p: P) => (
  <svg {...base(p)}><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" /><path d="M10 8l-4 4 4 4M6 12h9" /></svg>
);

export const User = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
);

export const Users = (p: P) => (
  <svg {...base(p)}><circle cx="9" cy="8" r="3.4" /><path d="M2.5 20c0-3.4 3-6 6.5-6s6.5 2.6 6.5 6" /><path d="M16 5.2a3.4 3.4 0 0 1 0 6.6M18 14.4c2.1.6 3.5 2.5 3.5 5.6" /></svg>
);

export const Star = ({ filled, ...p }: P & { filled?: boolean }) => (
  <svg {...base(p)} fill={filled ? "currentColor" : "none"}>
    <path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17.1 6.4 20.2l1.3-6.3L3 9.6l6.3-.7L12 3Z" />
  </svg>
);

export const Clock = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
);

export const Sparkles = (p: P) => (
  <svg {...base(p)}><path d="M12 3l1.6 4.9L18.5 9.5l-4.9 1.6L12 16l-1.6-4.9L5.5 9.5l4.9-1.6L12 3Z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></svg>
);

export const TrendUp = (p: P) => (
  <svg {...base(p)}><path d="M3 17 9 11l4 4 8-8" /><path d="M15 7h6v6" /></svg>
);

export const TrendDown = (p: P) => (
  <svg {...base(p)}><path d="M3 7 9 13l4-4 8 8" /><path d="M15 17h6v-6" /></svg>
);

export const Coins = (p: P) => (
  <svg {...base(p)}><ellipse cx="9" cy="6.5" rx="6" ry="3" /><path d="M3 6.5v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><path d="M9 14.5v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><ellipse cx="15" cy="15" rx="6" ry="3" /></svg>
);

export const Radio = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="2" /><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2" /></svg>
);

export const Settings = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>
);
