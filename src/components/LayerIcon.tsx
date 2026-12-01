import type { ReactElement } from "react";
import { LAYER_COLOR } from "../data/layer-visual";

// אייקון לכל שכבה, תמיד בצבע השכבה. אותו אייקון ואותו צבע בכל מקום באפליקציה.
// ציור קו פשוט על רשת 24, כדי שיישאר קריא גם בגודל 14.
const GLYPH: Record<string, ReactElement> = {
  arch: (
    <>
      <rect x="5" y="3" width="14" height="18" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10.5 21v-5h3v5" />
    </>
  ),
  plan: (
    <>
      <rect x="3" y="3" width="18" height="18" strokeDasharray="3 2" />
      <path d="M3 12h18M12 3v18" />
    </>
  ),
  prop: (
    <>
      <path d="M4 20V4" />
      <path d="M4 4h12l-3 4 3 4H4" />
      <path d="M2 20h20" strokeDasharray="2 2" />
    </>
  ),
  lic: (
    <>
      <path d="M6 2h9l4 4v16H6z" />
      <path d="M9 13l2.5 2.5L16 11" />
    </>
  ),
  land: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="M12 15v7M9 22h6" />
    </>
  ),
  env: (
    <>
      <path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z" />
      <path d="M5 19l8-8" />
    </>
  ),
  roads: (
    <>
      <path d="M8 3L4 21M16 3l4 18" />
      <path d="M12 4v3M12 10v3M12 16v4" />
    </>
  ),
  fire: (
    <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-5 1-9z" />
  ),
  sanit: (
    <>
      <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15" />
      <path d="M10 10v7M14 10v7" />
    </>
  ),
  maint: (
    <path d="M14.5 3a5 5 0 0 0-4.6 6.9L3 16.8 7.2 21l6.9-6.9A5 5 0 0 0 21 9.5l-3.2 3.2-3.3-3.3L17.7 6.2A5 5 0 0 0 14.5 3z" />
  ),
  drain: (
    <>
      <path d="M12 2c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z" />
      <path d="M4 19h16M7 22h10" />
    </>
  ),
  water: (
    <>
      <path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" />
      <path d="M9 15a3 3 0 0 0 3 3" />
    </>
  ),
  sewer: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M6 9h12M5 12h14M6 15h12" />
    </>
  ),
  light: (
    <>
      <path d="M8 22h8M12 22V8" />
      <path d="M12 8h6l1 3h-8" />
      <path d="M15 14l1 2M18 13l2 1" />
    </>
  ),
  power: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  edu: (
    <>
      <circle cx="12" cy="5" r="2.5" />
      <path d="M12 8v7M8 11h8M12 15l-3 6M12 15l3 6" />
    </>
  ),
};

export function LayerIcon({ id, size = 18, className = "", onDark = false }: { id: string; size?: number; className?: string; onDark?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`inline-block shrink-0 ${className}`}
      fill="none"
      stroke={onDark ? "#ffffff" : LAYER_COLOR[id] ?? "#888"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {GLYPH[id]}
    </svg>
  );
}

// אייקון האפליקציה: שלוש שכבות שקופות מעל קו קרקע, ושורש אחד שמחבר אותן.
export function AppIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect width="32" height="32" rx="6" fill="#6d1a2b" />
      <path d="M6 10l10-4 10 4-10 4z" fill="#ffffff" opacity="0.95" />
      <path d="M6 15l10 4 10-4" fill="none" stroke="#4f9ad0" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M6 20l10 4 10-4" fill="none" stroke="#7aa36b" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 14v13" stroke="#d4a017" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
