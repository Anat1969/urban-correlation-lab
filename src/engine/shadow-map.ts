// מפת צל על הקרקע מהמבנים האמיתיים. חישוב גאומטרי: קרן מכל נקודה לכיוון השמש, בדיקה אם היא פוגשת מבנה.
// קואורדינטות במודל: x מזרח, y צפון, z גובה. השמש מ-sun.ts באותו מוסכמה.
import { pointInPolygon, type Pt } from "./ideal";
import { sunDirection, type SunPos } from "./sun";

export type ShadowBuilding = { polygon: [number, number][]; heightM: number };

// מחזיר מערך 0/1 בגודל n×n, לכל תא בגודל cellM, מרוכז בנקודה (0,0).
export function groundShadowGrid(buildings: ShadowBuilding[], sun: SunPos, n: number, cellM: number): Uint8Array {
  const out = new Uint8Array(n * n);
  if (sun.elevationDeg <= 0) return out;
  const d = sunDirection(sun); // [east, up, north]
  const dir = { x: d[0], y: d[2], z: d[1] };
  const half = (n * cellM) / 2;
  const maxH = Math.max(...buildings.map((b) => b.heightM), 0);
  const step = Math.min(cellM / 2, 1);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const p: Pt = { x: -half + (i + 0.5) * cellM, y: -half + (j + 0.5) * cellM };
      let shadowed = false;
      for (let t = step; t <= maxH / Math.max(dir.z, 1e-6) && !shadowed; t += step) {
        const x = p.x + dir.x * t;
        const y = p.y + dir.y * t;
        const z = dir.z * t;
        for (const b of buildings) {
          if (z < b.heightM && pointInPolygon({ x, y }, b.polygon)) {
            shadowed = true;
            break;
          }
        }
      }
      out[j * n + i] = shadowed ? 1 : 0;
    }
  }
  return out;
}
