import { describe, expect, it } from "vitest";
import { SITE_OBJECTS } from "../data/synthetic-site";
import { pathShadowFraction, pointInShadow, sunPosition } from "./sun";

describe("שמש וצל", () => {
  it("בצהריים בשוויון (21 במרץ) בשאר: גובה השמש קרוב ל-90 פחות קו רוחב", () => {
    const s = sunPosition(80, 12, 31.8);
    expect(Math.abs(s.elevationDeg - 58.2)).toBeLessThan(1);
  });
  it("לילה: אין צל מחושב, השמש מתחת לאופק", () => {
    const s = sunPosition(80, 0, 31.8);
    expect(s.elevationDeg).toBeLessThan(0);
  });
  it("נקודה בצל של מבנה נמצאת בצל, נקודה בצד השמש לא", () => {
    const bld = SITE_OBJECTS.find((o) => o.id === "bld-a")!;
    const sun = { elevationDeg: 45, azimuthDeg: 180 }; // שמש דרומית: הצל מצפון למבנה
    expect(pointInShadow([-12, 0.05, 15], sun, [bld])).toBe(true);
    expect(pointInShadow([-12, 0.05, -15], sun, [bld])).toBe(false);
  });
  it("שבר צל של מסלול הוא בין 0 ל-1 ומחושב מחדש לאותו קלט", () => {
    const road = SITE_OBJECTS.find((o) => o.id === "road-1")!;
    const sun = sunPosition(80, 12, 31.8);
    const a = pathShadowFraction(road, sun, SITE_OBJECTS, 10);
    const b = pathShadowFraction(road, sun, SITE_OBJECTS, 10);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThanOrEqual(1);
  });
});
