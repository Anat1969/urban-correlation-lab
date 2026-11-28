import { describe, expect, it } from "vitest";
import { runoffEstimate } from "./estimates";

describe("אומדן נגר", () => {
  it("שטח 1000 מ\"ר, גשם 30 מ\"מ, מקדם 0.9 נותנים 27 מ\"ק", () => {
    const r = runoffEstimate([{ id: "roof", areaM2: 1000, runoffCoefficient: 0.9, assumed: true }], 30);
    expect(r.totalM3).toBe(27);
    expect(r.label).toBe("אומדן");
  });
  it("חלחול (מקדם 0) לא מייצר נגר", () => {
    const r = runoffEstimate([{ id: "lawn", areaM2: 500, runoffCoefficient: 0, assumed: true }], 40);
    expect(r.totalM3).toBe(0);
  });
  it("גשם שלילי נדחה", () => {
    expect(() => runoffEstimate([], -1)).toThrow();
  });
});
