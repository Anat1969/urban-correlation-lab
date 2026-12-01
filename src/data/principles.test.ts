import { describe, expect, it } from "vitest";
import { PRINCIPLES } from "./principles";
import { DOMAINS } from "./infra";

describe("עקרונות מנחים", () => {
  const ids = new Set(DOMAINS.map((d) => d.id));
  it("ארבעה עקרונות, לפי המלצה 1", () => {
    expect(PRINCIPLES.map((p) => p.short)).toEqual(["CPTED", 'ת"י 1918', "ISO 55000", "אוויר נקי"]);
  });
  it("כל שכבה בעיקרון קיימת, ובלי כפילויות", () => {
    for (const p of PRINCIPLES) {
      for (const m of p.members) expect(ids.has(m.layer), `${p.id} -> ${m.layer}`).toBe(true);
      expect(new Set(p.members.map((m) => m.layer)).size).toBe(p.members.length);
    }
  });
  it("מספר השכבות לפי המסמך: 4, 7, כל ה-16, ו-2 ועוד פרשנות", () => {
    expect(PRINCIPLES.map((p) => p.members.length)).toEqual([4, 7, 16, 3]);
    expect(PRINCIPLES[3].members.filter((m) => m.basis === "פרשנות").map((m) => m.layer)).toEqual(["roads"]);
  });
  it("לכל עיקרון מקור, ומעמד המקור מסומן כלא מאומת", () => {
    for (const p of PRINCIPLES) expect(p.sourceStatus).toContain("לא אומת");
  });
});
