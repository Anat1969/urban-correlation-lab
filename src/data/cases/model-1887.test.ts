import { describe, expect, it } from "vitest";
import model from "./tik-1887-model.generated.json";
import { distancePointToPolygon, evaluateIdeal, pointInPolygon, polygonArea } from "../../engine/ideal";

const footprintTotal = model.buildings.reduce((s, b) => s + polygonArea(b.polygon as [number, number][]), 0);

describe("מודל 1887 מיובא", () => {
  it("שטח הטביעות תואם את שטח המבנים במניפסט (6,831 מ\"ר)", () => {
    expect(Math.abs(footprintTotal - 6831) / 6831).toBeLessThan(0.001);
  });
  it("מספר המבנים והעצים תואם לחומר המקור", () => {
    expect(model.buildings.length).toBe(7);
    expect(model.trees.proposed.length).toBe(119);
    expect(model.trees.existingPreserved.length).toBe(80);
  });
  it("הקריטריונים מחושבים על המודל המיובא בלי לזרוק שדה", () => {
    const c = evaluateIdeal({
      buildings: model.buildings.map((b) => ({ id: b.id, polygon: b.polygon as [number, number][] })),
      trees: model.trees.proposed,
      hydrants: model.water.hydrants,
      lamps: model.lamps,
      fire: model.fire,
      runoff: model.runoff ? { share: model.runoff.share, targetShare: 0.75, volume: model.runoff.volume } : null,
      siteAreaM2: model.siteAreaM2,
    });
    expect(c.length).toBe(6);
  });
});

describe("עקביות בין המסך למנוע", () => {
  it("מספר הקונפליקטים לעצים המוצעים זהה למנוע המודל האידיאלי (17 בהנחת 2 מ')", () => {
    const polys = model.buildings.map((b) => ({ id: b.id, polygon: b.polygon as [number, number][] }));
    let n = 0;
    for (const t of model.trees.proposed) {
      if (polys.some((b) => pointInPolygon(t, b.polygon) || distancePointToPolygon(t, b.polygon) < t.diameterM / 2 + 2)) n++;
    }
    expect(n).toBe(17);
  });
});
