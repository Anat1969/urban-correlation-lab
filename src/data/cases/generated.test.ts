import { describe, expect, it } from "vitest";
import c1887 from "./tik-1887.generated.json";
import c1909 from "./tik-1909.generated.json";
import c1910 from "./tik-1910.generated.json";
import c1911 from "./tik-1911.generated.json";
import c1912 from "./tik-1912.generated.json";
import c1913 from "./tik-1913.generated.json";

const cases = [c1887, c1909, c1910, c1911, c1912, c1913];

describe("תיקי תכנון מיובאים", () => {
  it("כל תיק יובא עם דרישות שיש להן סעיף וציטוט", () => {
    for (const c of cases) {
      expect(c.requirements.length).toBeGreaterThan(0);
      for (const r of c.requirements) {
        expect(r.quote.length).toBeGreaterThan(0);
        expect(r.section.length).toBeGreaterThan(0);
      }
    }
  });
  it("כל תיק מסומן עם קומיט מקור", () => {
    for (const c of cases) expect(c.sourceCommit).toBe("06f11db");
  });
  it("תיק 1887 כולל 113 דרישות כמו במקור", () => {
    expect(c1887.requirements.length).toBe(113);
  });
});
