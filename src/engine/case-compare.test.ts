import { describe, expect, it } from "vitest";
import { compareScenarios, parkingPerUnit } from "./case-compare";

const lots = [
  { lot: "1", use: "מגורים ה'", units: 208, totalAreaM2: 38519 },
  { lot: "1", use: "מסחר", units: null, totalAreaM2: 500 },
];
const parking = { required: 1003, proposed: 1003, unitsAssumed: 900 };

describe("השוואת תרחישים", () => {
  it("היחס חניה ליח\"ד נגזר מהמקור", () => {
    expect(parkingPerUnit(parking)).toBeCloseTo(1.1144, 3);
  });
  it("המוצע מעלה את דרישת החניה בהתאם ליחידות", () => {
    const [asProposed] = compareScenarios(lots, parking, 926, 900);
    expect(asProposed.parkingRequired).toBe(1032);
    expect(asProposed.parkingProposed).toBe(1003);
    expect(asProposed.parkingProposed < asProposed.parkingRequired).toBe(true);
  });
  it("התרחיש התואם הוראות מכסה את החניה", () => {
    const [, compliant] = compareScenarios(lots, parking, 926, 900);
    expect(compliant.parkingRequired).toBe(1003);
    expect(compliant.parkingProposed >= compliant.parkingRequired).toBe(true);
  });
  it("שטח מגורים מחושב רק משורות מגורים", () => {
    const [a] = compareScenarios(lots, parking, 926, 900);
    expect(a.residentialAreaM2).toBe(38519);
  });
});
