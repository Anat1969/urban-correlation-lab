import { describe, expect, it } from "vitest";
import { ATLAS } from "./atlas";
import { CORRELATIONS } from "./graph";

describe("אטלס וקורלציות", () => {
  it("כל קשר מפנה לכרטיסים קיימים", () => {
    const ids = new Set(ATLAS.map((c) => c.id));
    for (const c of CORRELATIONS) {
      expect(ids.has(c.from)).toBe(true);
      expect(ids.has(c.to)).toBe(true);
    }
  });
  it("כל כרטיס בלי מקור מאומת מסומן כלא מאומת", () => {
    for (const c of ATLAS) {
      if (c.source.startsWith("חסר")) expect(c.verification).toBe("לא אומת");
    }
  });
  it("אין קשר שמסווג כמוכח בלי אימות", () => {
    expect(CORRELATIONS.some((c) => c.classification === "מוכח")).toBe(false);
  });
});
