import { describe, expect, it } from "vitest";
import { groundShadowGrid } from "./shadow-map";

// מבנה ריבועי 10×10 בגובה 10, בראשית. שמש בגובה 45 מעלות מהדרום (אזימוט 180): הצל צפונה.
const bld = [{ polygon: [[-5, -5], [5, -5], [5, 5], [-5, 5]] as [number, number][], heightM: 10 }];
const sun = { elevationDeg: 45, azimuthDeg: 180 };

describe("מפת צל", () => {
  it("תא צפונה למבנה נמצא בצל", () => {
    const n = 20;
    const cell = 2;
    const g = groundShadowGrid(bld, sun, n, cell);
    // מרכז התא: y ≈ 7 (צפון), x ≈ 0
    const i = Math.floor((0 + n * cell / 2) / cell);
    const j = Math.floor((7 + n * cell / 2) / cell);
    expect(g[j * n + i]).toBe(1);
  });
  it("תא דרומית למבנה, בצד השמש, לא בצל", () => {
    const n = 20;
    const cell = 2;
    const g = groundShadowGrid(bld, sun, n, cell);
    const i = Math.floor((0 + n * cell / 2) / cell);
    const j = Math.floor((-7 + n * cell / 2) / cell);
    expect(g[j * n + i]).toBe(0);
  });
  it("בלילה אין צל", () => {
    const g = groundShadowGrid(bld, { elevationDeg: -5, azimuthDeg: 0 }, 10, 2);
    expect(g.every((v) => v === 0)).toBe(true);
  });
});
