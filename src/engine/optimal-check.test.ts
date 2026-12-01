import { describe, expect, it } from "vitest";
import { checkOptimal } from "./optimal-check";
import { OPTIMAL_OBJECTS } from "../data/optimal-model";
import { IDEAS } from "../data/ideas";
import { DOMAINS } from "../data/infra";

describe("המודל האופטימלי", () => {
  const checks = checkOptimal();
  it("כל הנחיה נבדקת פעם אחת", () => {
    expect(new Set(checks.map((c) => c.ideaId))).toEqual(new Set(IDEAS.map((i) => i.id)));
    expect(checks.length).toBe(IDEAS.length);
  });
  it("כל הנחיה מרחבית מתקיימת במודל", () => {
    const failed = checks.filter((c) => c.ok === false).map((c) => `${c.ideaId}: ${c.measured}`);
    expect(failed).toEqual([]);
  });
  it("לכל שכבה, חוץ מרישוי, יש רכיב במודל", () => {
    const layers = new Set(OPTIMAL_OBJECTS.map((o) => o.layer));
    expect(DOMAINS.map((d) => d.id).filter((id) => !layers.has(id))).toEqual(["lic"]);
  });
  it("כל רכיב שהבדיקה מפנה אליו קיים", () => {
    const ids = new Set(OPTIMAL_OBJECTS.map((o) => o.id));
    for (const c of checks) for (const id of c.objectIds) expect(ids.has(id), `${c.ideaId} -> ${id}`).toBe(true);
  });
  it("הזזת עמוד תאורה אל תוך צמרת נתפסת", () => {
    const moved = OPTIMAL_OBJECTS.map((o) => (o.id === "lamp8" ? { ...o, shape: { kind: "pole" as const, x: 12, z: 2.3, h: 6 } } : o));
    expect(checkOptimal(moved).find((c) => c.ideaId === "I-LAMP-TREE")!.ok).toBe(false);
  });
});
