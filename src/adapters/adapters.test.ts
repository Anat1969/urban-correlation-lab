import { describe, expect, it } from "vitest";
import { fixtureAdapter, liveAdapter } from "./fixture-adapter";

describe("מתאמי מקור", () => {
  it("fixture מחזיר provenance עם מצב fixture וגרסה", async () => {
    const r = await fixtureAdapter.fetchRecords("DEMO-001");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.provenance.mode).toBe("fixture");
      expect(r.provenance.sourceVersion).toBe("fixture-1");
    }
  });
  it("פרויקט לא קיים נכשל ולא מחזיר רשומות ריקות כהצלחה", async () => {
    const r = await fixtureAdapter.fetchRecords("NOPE");
    expect(r.ok).toBe(false);
  });
  it("מתאם חי חסום ולא מדווח הצלחה", async () => {
    const r = await liveAdapter.fetchRecords("DEMO-001");
    expect(r.ok).toBe(false);
  });
});
