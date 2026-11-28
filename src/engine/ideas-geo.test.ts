import { describe, expect, it } from "vitest";
import { benchPlacements, lampInCanopyPlacements, pergolaPlacements, wasteRoomPlacement, type GeoInput } from "./ideas-geo";

const base: GeoInput = {
  benches: [{ x: 0, y: 0 }, { x: 50, y: 0 }],
  trees: [{ x: 2, y: 0 }],
  entries: [{ x: 0, y: 0 }],
  wasteLifts: [{ x: 3, y: 0 }, { x: 40, y: 0 }],
  buildings: [],
};

describe("מיקומי הצעות", () => {
  it("ספסל עם עץ בסמוך לא מסומן, ספסל בלי עץ כן", () => {
    const p = benchPlacements(base);
    expect(p.length).toBe(1);
    expect(p[0].x).toBe(50);
  });
  it("חדר אשפה נבחר במקום הרחוק ביותר מכניסה", () => {
    const p = wasteRoomPlacement(base);
    expect(p[0].x).toBe(40);
  });
  it("פרגולה לא מוצבת בתוך מבנה ולא ליד עץ", () => {
    const g: GeoInput = { ...base, trees: [], buildings: [{ polygon: [[-10, -10], [10, -10], [10, 10], [-10, 10]], heightM: 10 }] };
    const p = pergolaPlacements(g, 2, 3);
    for (const q of p) {
      expect(Math.abs(q.x) > 10 || Math.abs(q.y) > 10).toBe(true);
    }
  });
});

describe("עמוד תאורה בחופה", () => {
  it("עמוד ליד עץ מסומן, עמוד רחוק לא", () => {
    const g: GeoInput = { ...base, lamps: [{ x: 3, y: 0 }, { x: 30, y: 30 }] };
    const p = lampInCanopyPlacements(g);
    expect(p.length).toBe(1);
    expect(p[0].x).toBe(3);
  });
});
