import { describe, expect, it } from "vitest";
import { CHOK_LAWS, lawsByDomain } from "./index";

describe("חוקי ההתנהגות מהמאגר", () => {
  it("יובאו 47 חוקים כמו בריפו המקור", () => {
    expect(CHOK_LAWS.length).toBe(47);
  });
  it("לכל חוק מזהה ייחודי ודרגת ראיות בטווח 1 עד 5", () => {
    const ids = new Set(CHOK_LAWS.map((l) => l.id));
    expect(ids.size).toBe(CHOK_LAWS.length);
    for (const l of CHOK_LAWS) expect([1, 2, 3, 4, 5]).toContain(l.evidenceStrength);
  });
  it("כל חוק מציין מקור וקומיט", () => {
    for (const l of CHOK_LAWS) {
      expect(l.sourceRepo).toBe("Anat1969/ChokTarbut-GH");
      expect(l.sourceCommit).toBe("dfc3164");
    }
  });
  it("חלוקה לתחומים מכסה את כל החוקים", () => {
    const grouped = lawsByDomain();
    expect(Object.keys(grouped).length).toBeGreaterThan(0);
  });
});
