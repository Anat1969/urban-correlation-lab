// רשומות החלטה מתוך DECISIONS.md, לתצוגה בלבד.
export type DecisionRecord = { id: string; title: string; status: "מוצע" | "פתוח" | "אושר" | "נדחה" };

export const DECISION_RECORDS: DecisionRecord[] = [
  { id: "ADR-001", title: "Claude Code מפתח ראשי", status: "מוצע" },
  { id: "ADR-002", title: "GitHub פרטי ו-Vercel preview", status: "מוצע" },
  { id: "ADR-003", title: "React, TypeScript, Vite, Tailwind", status: "אושר" },
  { id: "ADR-004", title: "יעדים ומשקלות מקצועיים", status: "פתוח" },
  { id: "ADR-005", title: "אב-טיפוס חזותי עם נתוני דמה", status: "מוצע" },
  { id: "ADR-009", title: "אישור שלבים 00 עד 04 ותחום שלב 01", status: "אושר" },
];
