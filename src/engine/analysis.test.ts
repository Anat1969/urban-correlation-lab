import { describe, expect, it } from "vitest";
import { compare, draftOpinion, measure, requirements } from "./analysis";

const val = (s: "PROPOSED" | "OPTIMIZED" | "IDEAL", id: string) => measure(s).find((m) => m.id === id)?.value ?? null;

describe("מנוע חלופות", () => {
  it("המוצע מזהה שתי חפיפות עץ-מרתף", () => {
    expect(val("PROPOSED", "conflicts")).toBe(2);
  });
  it("חלופה מפחיתה חפיפות ל-0 בלי לשנות את שטח החופה", () => {
    expect(val("OPTIMIZED", "conflicts")).toBe(0);
    expect(val("OPTIMIZED", "canopy")).toBe(val("PROPOSED", "canopy"));
  });
  it("מצב שלא נמדד מחזיר null ולא אפס", () => {
    expect(val("IDEAL", "conflicts")).toBeNull();
    expect(val("IDEAL", "canopy")).toBeNull();
  });
  it("דרישה לא נבדקת נשארת unknown ולא pass", () => {
    const r = requirements("OPTIMIZED").find((x) => x.id === "R-2");
    expect(r?.result).toBe("unknown");
  });
  it("חוות הדעת מסומנת כטיוטה ואינה טוענת לאישור", () => {
    expect(draftOpinion("PROPOSED")).toContain("טיוטה, לא אושרה");
  });
});

describe("השוואת תרחישים", () => {
  it("מוצע מול חלופה ב': חפיפות יורדות, שטח חופה לא משתנה", () => {
    const rows = compare("PROPOSED", "OPTIMIZED");
    expect(rows.find((r) => r.id === "conflicts")?.delta).toBe(-2);
    expect(rows.find((r) => r.id === "canopy")?.delta).toBe(0);
  });
  it("השוואה עם תרחיש לא נמדד לא מחשבת הפרש", () => {
    const rows = compare("PROPOSED", "IDEAL");
    expect(rows.every((r) => r.delta === null)).toBe(true);
  });
});
