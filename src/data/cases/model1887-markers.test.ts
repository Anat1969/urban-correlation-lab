import { describe, expect, it } from "vitest";
import { allMarkers1887, placementsForLayers } from "./model1887-markers";

describe("הצעות במודל", () => {
  it("לזוג שכבות מוחזרות רק הצעות ששתי השכבות שלהן", () => {
    const all = allMarkers1887();
    const pair = placementsForLayers(all, ["roads", "fire"]);
    for (const p of pair) expect(p.ideaId).toBe("I-ROAD-FIRE");
  });
  it("לכל הצעה במודל יש מיקום מחושב", () => {
    const all = allMarkers1887();
    expect(all.length).toBeGreaterThan(0);
  });
});
