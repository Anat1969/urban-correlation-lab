import { describe, expect, it } from "vitest";
import { distancePointToPolygon, evaluateIdeal, pointInPolygon, pointInRotatedRect, polygonArea, type ModelInput } from "./ideal";

const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];

const base: ModelInput = {
  buildings: [{ id: "b", polygon: square }],
  trees: [],
  hydrants: [],
  lamps: [],
  fire: [],
  runoff: null,
  siteAreaM2: 1000,
};

describe("גיאומטריה", () => {
  it("שטח ריבוע 10 על 10 הוא 100", () => expect(polygonArea(square)).toBe(100));
  it("נקודה בתוך ומחוץ לריבוע", () => {
    expect(pointInPolygon({ x: 5, y: 5 }, square)).toBe(true);
    expect(pointInPolygon({ x: 15, y: 5 }, square)).toBe(false);
  });
  it("מרחק מנקודה מחוץ לריבוע לצלע", () => {
    expect(distancePointToPolygon({ x: 13, y: 5 }, square)).toBeCloseTo(3, 5);
  });
  it("מלבן מסובב: נקודה במרכז נכללת, נקודה מחוץ לו לא", () => {
    const r = { x: 0, y: 0, w: 4, h: 2, angleRad: Math.PI / 2 };
    expect(pointInRotatedRect({ x: 0, y: 1.5 }, r)).toBe(true);
    expect(pointInRotatedRect({ x: 1.5, y: 0 }, r)).toBe(false);
  });
});

describe("מודל אידיאלי", () => {
  it("עץ בתוך מבנה הוא קונפליקט", () => {
    const c = evaluateIdeal({ ...base, trees: [{ x: 5, y: 5, diameterM: 4 }] }).find((x) => x.layer === "עצים");
    expect(c?.status).toBe("conflict");
  });
  it("עץ רחוק ממבנה עובר", () => {
    const c = evaluateIdeal({ ...base, trees: [{ x: 50, y: 50, diameterM: 4 }] }).find((x) => x.layer === "עצים");
    expect(c?.status).toBe("met");
  });
  it("עמוד תאורה בתוך רחבת כיבוי הוא קונפליקט", () => {
    const c = evaluateIdeal({ ...base, lamps: [{ x: 0, y: 0 }], fire: [{ x: 0, y: 0, w: 4, h: 4, angleRad: 0 }] }).find((x) => x.layer === "תאורה וכיבוי");
    expect(c?.status).toBe("conflict");
  });
  it("עץ בתוך רחבת כיבוי הוא קונפליקט", () => {
    const c = evaluateIdeal({ ...base, trees: [{ x: 0, y: 0, diameterM: 2 }], fire: [{ x: 0, y: 0, w: 4, h: 4, angleRad: 0 }] }).find((x) => x.criterion === "אין עץ בתוך רחבת כיבוי");
    expect(c?.status).toBe("conflict");
  });
  it("ללא רחבות כיבוי התאורה לא נמדדה ולא נחשבת כעוברת", () => {
    const c = evaluateIdeal({ ...base, lamps: [{ x: 0, y: 0 }] }).find((x) => x.layer === "תאורה וכיבוי");
    expect(c?.status).toBe("not-measured");
  });
  it("ניקוז עובר רק אם השיעור עומד ביעד", () => {
    const met = evaluateIdeal({ ...base, runoff: { share: 0.75, targetShare: 0.75, volume: 3649 } }).find((x) => x.layer === "ניקוז ונגר");
    const missed = evaluateIdeal({ ...base, runoff: { share: 0.5, targetShare: 0.75, volume: 3649 } }).find((x) => x.layer === "ניקוז ונגר");
    expect(met?.status).toBe("met");
    expect(missed?.status).toBe("conflict");
  });
});
