import { describe, expect, it } from "vitest";
import { canTransition, diffVersions } from "./lifecycle";

describe("מחזור חיים", () => {
  it("מעבר לשלב הבא עם החלטה מאושר", () => {
    expect(canTransition({ from: "רעיון", to: "תכנון מוקדם", decisionRef: "ADR-009" }).ok).toBe(true);
  });
  it("מעבר בלי החלטה נחסם", () => {
    expect(canTransition({ from: "רעיון", to: "תכנון מוקדם", decisionRef: null }).ok).toBe(false);
  });
  it("דילוג בשלבים נחסם", () => {
    expect(canTransition({ from: "רעיון", to: "סטטוטורי", decisionRef: "ADR-009" }).ok).toBe(false);
  });
  it("השוואת גרסאות מציגה רק שדות ששונו", () => {
    const d = diffVersions({ a: 1, b: 2 }, { a: 1, b: 3 });
    expect(d).toEqual([{ field: "b", before: 2, after: 3 }]);
  });
});
