// מחזור חיים של תוכנית, שלב 09. מעבר שלב דורש הפניה להחלטה. ללא החלטה אין מעבר.
export const STAGES = ["רעיון", "תכנון מוקדם", "סטטוטורי", "בינוי ועיצוב", "אישור", "רישוי", "ביצוע", "מעקב תפקוד"] as const;
export type Stage = (typeof STAGES)[number];

export type Transition = { from: Stage; to: Stage; decisionRef: string | null };

export function canTransition(t: Transition): { ok: boolean; reason: string } {
  const fromIdx = STAGES.indexOf(t.from);
  const toIdx = STAGES.indexOf(t.to);
  if (fromIdx < 0 || toIdx < 0) return { ok: false, reason: "שלב לא מוכר" };
  if (toIdx !== fromIdx + 1) return { ok: false, reason: "מותר לעבור רק לשלב הבא" };
  if (!t.decisionRef) return { ok: false, reason: "חסרה הפניה להחלטה" };
  return { ok: true, reason: "מעבר מאושר לפי החלטה " + t.decisionRef };
}

// השוואת גרסאות: מחזיר רק שדות שהשתנו, כדי לא להציג שינוי שלא היה.
export function diffVersions<T extends Record<string, unknown>>(a: T, b: T): { field: string; before: unknown; after: unknown }[] {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys]
    .filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]))
    .sort()
    .map((k) => ({ field: k, before: a[k], after: b[k] }));
}
