// מנוע חלופות ומדידה, שלב 04. פונקציות טהורות על נתוני דמה סינתטיים בלבד.
import { SITE_OBJECTS, type SceneObject } from "../data/synthetic-site";

export type Scenario = "IDEAL" | "POTENTIAL" | "PROPOSED" | "OPTIMIZED";

export type Measurement = {
  id: string;
  label: string;
  value: number | null; // null = לא נמדד, לא אפס
  unit: string;
  status: "measured" | "unknown" | "not-applicable";
};

type Box = { min: [number, number, number]; max: [number, number, number] };

const toBox = (o: SceneObject): Box => {
  const [px, py, pz] = o.position;
  const [sx, sy, sz] = o.size;
  return {
    min: [px - sx / 2, py - sy / 2, pz - sz / 2],
    max: [px + sx / 2, py + sy / 2, pz + sz / 2],
  };
};

// חפיפה גאומטרית בלבד: נקודת מרכז העץ בתוך נפח המרתף. לא קובעת נזק.
export function treeInsideBasement(tree: SceneObject, basement: SceneObject): boolean {
  const b = toBox(basement);
  const [x, , z] = tree.position;
  return x >= b.min[0] && x <= b.max[0] && z >= b.min[2] && z <= b.max[2];
}

export function geometricConflicts(objects: SceneObject[]): { treeId: string; basementId: string }[] {
  const basements = objects.filter((o) => o.layer === "basement");
  const trees = objects.filter((o) => o.layer === "trees");
  const out: { treeId: string; basementId: string }[] = [];
  for (const t of trees) for (const b of basements) if (treeInsideBasement(t, b)) out.push({ treeId: t.id, basementId: b.id });
  return out;
}

// שטח חופה: סכום שטחי עיגולים. לא מאחד חפיפות; מסומן כאומדן עליון.
export function canopyAreaUpperBound(objects: SceneObject[]): number {
  return objects
    .filter((o) => o.layer === "trees")
    .reduce((sum, t) => {
      const diameter = Math.max(t.size[0], t.size[2]);
      const r = diameter / 2;
      return sum + Math.PI * r * r;
    }, 0);
}

// תרחיש: המוצע הוא מצב הדמה הנוכחי. חלופה ב' מזיזה עצים מחוץ למרתף.
export function scenarioObjects(scenario: Scenario): SceneObject[] | null {
  if (scenario === "PROPOSED") return SITE_OBJECTS;
  if (scenario === "OPTIMIZED") {
    return SITE_OBJECTS.map((o) =>
      o.layer === "trees" ? { ...o, position: [o.position[0], o.position[1], 24] as [number, number, number] } : o,
    );
  }
  // IDEAL ו-POTENTIAL דורשים נתוני אתר ותיאוריה שלא נקבעו: לא מחשבים.
  return null;
}

export function measure(scenario: Scenario): Measurement[] {
  const objects = scenarioObjects(scenario);
  if (!objects) {
    return [
      { id: "conflicts", label: "חפיפות עץ-מרתף", value: null, unit: "מספר", status: "unknown" },
      { id: "canopy", label: "שטח חופה (אומדן עליון)", value: null, unit: "מ\"ר", status: "unknown" },
    ];
  }
  return [
    { id: "conflicts", label: "חפיפות עץ-מרתף (גאומטריות)", value: geometricConflicts(objects).length, unit: "מספר", status: "measured" },
    { id: "canopy", label: "שטח חופה (אומדן עליון)", value: Math.round(canopyAreaUpperBound(objects) * 10) / 10, unit: "מ\"ר", status: "measured" },
  ];
}

// דרישה מחייבת נשארת נפרדת. אין קיזוז בציון.
export type Requirement = { id: string; text: string; result: "pass" | "fail" | "unknown" };

export function requirements(scenario: Scenario): Requirement[] {
  const conflicts = measure(scenario).find((m) => m.id === "conflicts")?.value ?? null;
  return [
    {
      id: "R-1",
      text: "אין עץ מעל נפח המרתף (הנחה גאומטרית, לא דרישה תקנית מאומתת)",
      result: conflicts === null ? "unknown" : conflicts === 0 ? "pass" : "fail",
    },
    { id: "R-2", text: "נגישות לתחזוקה של העצים: לא נבדקה", result: "unknown" },
  ];
}

export function draftOpinion(scenario: Scenario): string {
  const m = measure(scenario);
  const conflicts = m.find((x) => x.id === "conflicts")?.value;
  if (conflicts === null || conflicts === undefined) {
    return `טיוטה, לא אושרה: לתרחיש ${scenario} אין מדידה מאומתת. לא ניתן להסיק מסקנה.`;
  }
  return `טיוטה, לא אושרה: בתרחיש ${scenario} נמצאו ${conflicts} חפיפות גאומטריות בין עץ למרתף. זו בדיקת דמה, לא חוות דעת מקצועית. לא נבדקו נזק, שורשים, נגישות ותחזוקה.`;
}

// השוואה בין שני תרחישים. לא מסכמת מדדים: כל שורה נשארת נפרדת.
export type Comparison = { id: string; label: string; a: number | null; b: number | null; delta: number | null; note: string };

export function compare(a: Scenario, b: Scenario): Comparison[] {
  const ma = measure(a);
  const mb = measure(b);
  return ma.map((x) => {
    const y = mb.find((m) => m.id === x.id)!;
    const delta = x.value === null || y.value === null ? null : y.value - x.value;
    return {
      id: x.id,
      label: x.label,
      a: x.value,
      b: y.value,
      delta,
      note: delta === null ? "השוואה לא אפשרית: חסר מדידה באחד התרחישים" : delta === 0 ? "ללא שינוי" : delta < 0 ? "ירידה" : "עלייה",
    };
  });
}
