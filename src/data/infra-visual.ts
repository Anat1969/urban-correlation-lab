// משמעות צבע לפי קטגוריה. צבע אחד = משמעות אחת. לא משתנה לפי מסך.
export type Category = "water" | "green" | "traffic" | "build" | "service" | "social" | "energy";

export const CATEGORY_LABEL: Record<Category, string> = {
  water: "מים וניקוז",
  green: "נוף וצל",
  traffic: "תנועה וביטחון",
  build: "מבנה ותכנון",
  service: "שירות ותחזוקה",
  social: "חברה",
  energy: "אנרגיה ותאורה",
};

export const CATEGORY_COLOR: Record<Category, string> = {
  water: "#1d5fa8",
  green: "#2f6b3a",
  traffic: "#111111",
  build: "#6d1a2b",
  service: "#5c5c5c",
  social: "#8a8a8a",
  energy: "#8a6d1d",
};

export const DOMAIN_CATEGORY: Record<string, Category> = {
  arch: "build",
  land: "green",
  roads: "traffic",
  sanit: "service",
  drain: "water",
  water: "water",
  sewer: "water",
  fire: "traffic",
  env: "green",
  plan: "build",
  lic: "build",
  prop: "build",
  edu: "social",
  light: "energy",
  power: "energy",
  maint: "service",
};

// מיקום על מעגל, לפי סדר התחומים. יחיד לכל תחום.
export function circleLayout(ids: string[], radius = 200, cx = 260, cy = 260): Record<string, { x: number; y: number }> {
  const out: Record<string, { x: number; y: number }> = {};
  ids.forEach((id, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / ids.length;
    out[id] = { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
  });
  return out;
}
