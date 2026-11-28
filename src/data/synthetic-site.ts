// מודל סינתטי בלבד, מקור: הנחה לתצוגה. מידות במטרים, לא מיקום אמיתי.
export type LayerId = "buildings" | "basement" | "trees" | "roads" | "water" | "runoff";

export type SceneObject = {
  id: string;
  layer: LayerId;
  // מיקום מרכז ומידות לתיבה; לעצים: רדיוס חופה ב-w
  position: [number, number, number];
  size: [number, number, number];
  label: string;
};

export const LAYERS: { id: LayerId; label: string; color: string }[] = [
  { id: "buildings", label: "מבנים", color: "#6d1a2b" },
  { id: "basement", label: "מרתף", color: "#7a7a7a" },
  { id: "trees", label: "עצים", color: "#2f6b3a" },
  { id: "roads", label: "דרכים", color: "#111111" },
  { id: "water", label: "צנרת מים", color: "#1d5fa8" },
  { id: "runoff", label: "אגן נגר", color: "#6fa8c9" },
];

export const SITE_OBJECTS: SceneObject[] = [
  { id: "bld-a", layer: "buildings", position: [-12, 6, 0], size: [14, 12, 10], label: "מבנה א (סינתטי)" },
  { id: "bld-b", layer: "buildings", position: [12, 5, -4], size: [10, 10, 8], label: "מבנה ב (סינתטי)" },
  { id: "bas-1", layer: "basement", position: [0, -1.5, 0], size: [40, 3, 30], label: "מרתף דמה" },
  { id: "tree-1", layer: "trees", position: [3, 3, 5], size: [4, 6, 4], label: "עץ 1, חופה 4 מ'" },
  { id: "tree-2", layer: "trees", position: [-6, 3, 10], size: [5, 6, 5], label: "עץ 2, חופה 5 מ'" },
  { id: "road-1", layer: "roads", position: [0, 0.05, 18], size: [40, 0.1, 5], label: "דרך גישה (סינתטית)" },
  { id: "pipe-1", layer: "water", position: [0, -1, 4], size: [40, 0.6, 0.6], label: "צנרת מים (דמה)" },
  { id: "runoff-1", layer: "runoff", position: [0, 0.02, -12], size: [24, 0.04, 8], label: "אגן נגר (דמה)" },
];
