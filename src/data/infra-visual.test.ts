import { describe, expect, it } from "vitest";
import { DOMAINS } from "./infra";
import { CATEGORY_COLOR, DOMAIN_CATEGORY, circleLayout } from "./infra-visual";

describe("תצוגה ויזואלית של תשתיות", () => {
  it("לכל תחום קטגוריה וצבע", () => {
    for (const d of DOMAINS) {
      expect(DOMAIN_CATEGORY[d.id]).toBeDefined();
      expect(CATEGORY_COLOR[DOMAIN_CATEGORY[d.id]]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
  it("מיקומים ייחודיים לכל תחום", () => {
    const pos = circleLayout(DOMAINS.map((d) => d.id));
    const keys = new Set(Object.values(pos).map((p) => `${Math.round(p.x)},${Math.round(p.y)}`));
    expect(keys.size).toBe(DOMAINS.length);
  });
});
