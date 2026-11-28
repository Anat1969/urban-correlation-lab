import { describe, expect, it } from "vitest";
import { CASE_1887 } from "./naot-sapir-1887";

describe("תיק נאות ספיר 1887", () => {
  it("מספר המבנים תואם לספירה במקור", () => {
    expect(CASE_1887.buildings.length).toBe(CASE_1887.counts.buildings);
  });
  it("הפער ביחידות הדיור תואם את סך ההפרשים לפי מגרש", () => {
    const gap = CASE_1887.units.byLot.reduce((s, r) => s + (r.booklet - r.table5), 0);
    expect(gap).toBe(26);
    expect(CASE_1887.units.designBookletTotal - CASE_1887.units.planTotal).toBe(gap);
  });
  it("כל ממצא מסומן כ-no או na, לא כעובר", () => {
    for (const f of CASE_1887.findings) expect(["no", "na"]).toContain(f.status);
  });
  it("כל מבנה מסווג כעובדה, פרשנות או הנחה", () => {
    for (const b of CASE_1887.buildings) expect(["עובדה", "פרשנות", "הנחה"]).toContain(b.classification);
  });
});
