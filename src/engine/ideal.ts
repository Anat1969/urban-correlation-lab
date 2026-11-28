// מודל אידיאלי כהשוואה. לכל שכבה יעד משלה, ובין שכבות בדיקת קונפליקטים.
// כל יעד מסומן: "מקור" (מהריפו המקורי) או "הנחה" (לכיול מול מומחים). לא מוגדר כתקן.

export type Pt = { x: number; y: number };
export type Status = "met" | "conflict" | "not-measured";
export type Criterion = {
  layer: string;
  criterion: string;
  target: string;
  measured: string;
  status: Status;
  basis: "מקור" | "הנחה";
};

export function polygonArea(poly: [number, number][]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

export function pointInPolygon(p: Pt, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distToSegment(p: Pt, a: [number, number], b: [number, number]): number {
  const [ax, ay] = a;
  const [bx, by] = b;
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / len2));
  return Math.hypot(p.x - (ax + t * dx), p.y - (ay + t * dy));
}

export function distancePointToPolygon(p: Pt, poly: [number, number][]): number {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) best = Math.min(best, distToSegment(p, poly[i], poly[(i + 1) % poly.length]));
  return best;
}

// מלבן מסובב: מרכז, רוחב, גובה, זווית בראדיאנים. הנחת הפורמט מהמקור: [x, y, w, h, angle].
export function pointInRotatedRect(p: Pt, r: { x: number; y: number; w: number; h: number; angleRad: number }): boolean {
  const dx = p.x - r.x;
  const dy = p.y - r.y;
  const c = Math.cos(-r.angleRad);
  const s = Math.sin(-r.angleRad);
  const lx = dx * c - dy * s;
  const ly = dx * s + dy * c;
  return Math.abs(lx) <= r.w / 2 && Math.abs(ly) <= r.h / 2;
}

export type IdealAssumptions = { treeClearanceM: number; hydrantClearanceM: number };
export const DEFAULT_ASSUMPTIONS: IdealAssumptions = { treeClearanceM: 2, hydrantClearanceM: 2 };

export type ModelInput = {
  buildings: { id: string; polygon: [number, number][] }[];
  trees: { x: number; y: number; diameterM: number }[];
  hydrants: Pt[];
  lamps: Pt[];
  fire: { x: number; y: number; w: number; h: number; angleRad: number }[];
  runoff: { share: number; targetShare: number; volume: number } | null;
  siteAreaM2: number | null;
};

export function evaluateIdeal(m: ModelInput, a: IdealAssumptions = DEFAULT_ASSUMPTIONS): Criterion[] {
  const out: Criterion[] = [];

  // עצים: לא בתוך מבנה, ולא קרוב מדי לנקודה שנבחרה (הנחה)
  const treeConflicts = m.trees.filter((t) =>
    m.buildings.some((b) => pointInPolygon(t, b.polygon) || distancePointToPolygon(t, b.polygon) < t.diameterM / 2 + a.treeClearanceM),
  ).length;
  out.push({
    layer: "עצים",
    criterion: "אין עץ בתוך מבנה או בתוך מרחק הקרבה מהמבנה",
    target: `0 קונפליקטים (מרחק הקרבה ${a.treeClearanceM} מ' הנחה)`,
    measured: `${treeConflicts} מתוך ${m.trees.length} עצים`,
    status: treeConflicts === 0 ? "met" : "conflict",
    basis: "הנחה",
  });

  // הידרנטים מול עצים
  const hydrantConflicts = m.hydrants.filter((h) => m.trees.some((t) => Math.hypot(t.x - h.x, t.y - h.y) < a.hydrantClearanceM)).length;
  out.push({
    layer: "מים וכיבוי",
    criterion: "אין עץ קרוב מדי להידרנט",
    target: `0 קונפליקטים (מרחק ${a.hydrantClearanceM} מ' הנחה)`,
    measured: `${hydrantConflicts} מתוך ${m.hydrants.length} הידרנטים`,
    status: hydrantConflicts === 0 ? "met" : "conflict",
    basis: "הנחה",
  });

  // תאורה בתוך רחבת כיבוי (ממצא מקור)
  const lampInFire = m.lamps.filter((l) => m.fire.some((f) => pointInRotatedRect(l, f))).length;
  out.push({
    layer: "תאורה וכיבוי",
    criterion: "אין עמוד תאורה בתוך רחבת כיבוי",
    target: "0 קונפליקטים",
    measured: `${lampInFire} מתוך ${m.lamps.length} עמודים`,
    status: m.fire.length === 0 ? "not-measured" : lampInFire === 0 ? "met" : "conflict",
    basis: "מקור",
  });

  // עצים בתוך רחבת כיבוי (ממצא מקור)
  const treeInFire = m.trees.filter((t) => m.fire.some((f) => pointInRotatedRect(t, f))).length;
  out.push({
    layer: "עצים וכיבוי",
    criterion: "אין עץ בתוך רחבת כיבוי",
    target: "0 קונפליקטים",
    measured: `${treeInFire} מתוך ${m.trees.length} עצים`,
    status: m.fire.length === 0 ? "not-measured" : treeInFire === 0 ? "met" : "conflict",
    basis: "מקור",
  });

  // ניקוז: נפח נשמר מול יעד המקור
  if (m.runoff) {
    const met = m.runoff.share >= m.runoff.targetShare - 1e-9;
    out.push({
      layer: "ניקוז ונגר",
      criterion: "שיעור אגירה מנפח הנגר לפי הטבלה המחייבת בעמ' 24",
      target: `${Math.round(m.runoff.targetShare * 100)}% מתוך ${Math.round(m.runoff.volume)} מ"ק`,
      measured: `${Math.round(m.runoff.share * 100)}%`,
      status: met ? "met" : "conflict",
      basis: "מקור",
    });
  } else {
    out.push({ layer: "ניקוז ונגר", criterion: "שיעור אגירה", target: "לפי המקור", measured: "אין נתון", status: "not-measured", basis: "מקור" });
  }

  // כיסוי: מדידה בלבד, בלי יעד (לא נקבע יעד בלי מקור)
  const built = m.buildings.reduce((s, b) => s + polygonArea(b.polygon), 0);
  out.push({
    layer: "מבנים",
    criterion: "שטח מבנים מתוך שטח המגרש",
    target: "לא נקבע יעד בלי מקור",
    measured: m.siteAreaM2 ? `${Math.round(built)} מ"ר (${((built / m.siteAreaM2) * 100).toFixed(1)}%)` : `${Math.round(built)} מ"ר`,
    status: "not-measured",
    basis: "הנחה",
  });

  return out;
}
