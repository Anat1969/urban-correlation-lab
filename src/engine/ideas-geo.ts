// מיקום הצעות במודל לפי נתונים אמיתיים. כל מיקום חושב מהנתונים, והמקור מסומן.
import { pointInPolygon, type Pt } from "./ideal";
import { groundShadowGrid } from "./shadow-map";
import { sunPosition } from "./sun";

export type Placement = { ideaId: string; x: number; y: number; label: string };
export type Pts = { x: number; y: number }[];
export type GeoInput = {
  benches: Pts;
  lamps?: Pts;
  trees: Pts;
  entries: Pts;
  wasteLifts: Pts;
  buildings: { polygon: [number, number][]; heightM: number }[];
};

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

// ספסל בלי עץ בתוך 6 מ': מציעים עץ בעמדה שלו (נקודה לתכנון)
export function benchPlacements(g: GeoInput): Placement[] {
  return g.benches
    .filter((b) => !g.trees.some((t) => dist(b, t) <= 6))
    .map((b, i) => ({ ideaId: "I-BENCH-TREE", x: b.x, y: b.y, label: `ספסל ${i + 1}: הצעה לעץ בסמוך` }));
}

// חדר אשפה: מקום הפינוי הרחוק ביותר מכל הכניסות
export function wasteRoomPlacement(g: GeoInput): Placement[] {
  if (g.wasteLifts.length === 0 || g.entries.length === 0) return [];
  let best = g.wasteLifts[0];
  let bestD = -1;
  for (const w of g.wasteLifts) {
    const d = Math.min(...g.entries.map((e) => dist(w, e)));
    if (d > bestD) {
      bestD = d;
      best = w;
    }
  }
  return [{ ideaId: "I-WASTE-FAR", x: best.x, y: best.y, label: `פינוי: ${Math.round(bestD)} מ' מהכניסה הקרובה` }];
}

// פרגולה בשמש: תאים בתוך המגרש, מחוץ לצל ולמבנים, בשעת השיא
export function pergolaPlacements(g: GeoInput, n = 2, count = 2): Placement[] {
  const size = 140;
  const cell = 2;
  const grid = groundShadowGrid(g.buildings, sunPosition(80, 12, 31.8), size, cell);
  const half = (size * cell) / 2;
  const candidates: { x: number; y: number }[] = [];
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      if (grid[j * size + i]) continue;
      const x = -half + (i + 0.5) * cell;
      const y = -half + (j + 0.5) * cell;
      const p = { x, y };
      if (g.buildings.some((b) => pointInPolygon(p, b.polygon))) continue;
      if (g.trees.some((t) => dist(p, t) < 6)) continue;
      if (Math.abs(x) > 130 || Math.abs(y) > 130) continue;
      candidates.push(p);
    }
  }
  const picked: { x: number; y: number }[] = [];
  for (const c of candidates) {
    if (picked.length >= count) break;
    if (picked.every((p) => dist(p, c) >= n * 10)) picked.push(c);
  }
  return picked.map((p, i) => ({ ideaId: "I-PERGOLA-SUN", x: p.x, y: p.y, label: `פרגולה ${i + 1}: שמש בשעה 12` }));
}

// עמוד תאורה בתוך חופת עץ (רדיוס 2 מ' בלבד, הנחה): מסומן לשקילת הזזה
export function lampInCanopyPlacements(g: GeoInput, radiusM = 2): Placement[] {
  return (g.lamps ?? [])
    .filter((l) => g.trees.some((t) => dist(l, t) <= radiusM))
    .map((l, i) => ({ ideaId: "I-LAMP-TREE", x: l.x, y: l.y, label: `עמוד ${i + 1}: בתוך חופת עץ (הנחה ${radiusM} מ')` }));
}

export function allPlacements(g: GeoInput): Placement[] {
  return [...benchPlacements(g), ...wasteRoomPlacement(g), ...pergolaPlacements(g), ...lampInCanopyPlacements(g)];
}
