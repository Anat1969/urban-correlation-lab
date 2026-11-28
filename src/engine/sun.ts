// חישוב גאומטרי של מיקום שמש וצל. לא סימולציה מאומתת. שעה היא שעה סולרית (קלט מפורש).
import type { SceneObject } from "../data/synthetic-site";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export type SunPos = { elevationDeg: number; azimuthDeg: number }; // אזימוט מהצפון, עם כיוון השעון

// קירוב סטנדרטי: נטייה ושעון משוואה. מדויק מספיק לתכנון ראשוני בלבד.
export function sunPosition(dayOfYear: number, solarHour: number, latDeg: number): SunPos {
  const B = rad((360 / 365) * (dayOfYear - 81));
  const decl = rad(23.44 * Math.sin(rad((360 / 365) * (284 + dayOfYear))));
  const H = rad(15 * (solarHour - 12));
  const phi = rad(latDeg);
  const sinEl = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(H);
  const el = Math.asin(Math.min(1, Math.max(-1, sinEl)));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi));
  void B;
  return { elevationDeg: deg(el), azimuthDeg: (deg(az) + 180 + 360) % 360 };
}

type Vec = [number, number, number];

// קרן מנקודה לכיוון השמש נחתכת עם תיבה? (שיטת slabs)
export function rayHitsBox(origin: Vec, dir: Vec, min: Vec, max: Vec): boolean {
  let tmin = 0;
  let tmax = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-12) {
      if (origin[i] < min[i] || origin[i] > max[i]) return false;
    } else {
      const t1 = (min[i] - origin[i]) / dir[i];
      const t2 = (max[i] - origin[i]) / dir[i];
      tmin = Math.max(tmin, Math.min(t1, t2));
      tmax = Math.min(tmax, Math.max(t1, t2));
      if (tmin > tmax) return false;
    }
  }
  return true;
}

// כיוון מהנקודה אל השמש: x מזרח, z צפון, y מעלה
export function sunDirection(p: SunPos): Vec {
  const el = rad(p.elevationDeg);
  const az = rad(p.azimuthDeg);
  return [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
}

export function pointInShadow(point: Vec, sun: SunPos, obstacles: SceneObject[]): boolean {
  if (sun.elevationDeg <= 0) return true; // לילה: אין שמש
  const dir = sunDirection(sun);
  return obstacles.some((o) => {
    const [px, py, pz] = o.position;
    const [sx, sy, sz] = o.size;
    const min: Vec = [px - sx / 2, py - sy / 2, pz - sz / 2];
    const max: Vec = [px + sx / 2, py + sy / 2, pz + sz / 2];
    return rayHitsBox(point, dir, min, max);
  });
}

// שבר השטח של מסלול שנמצא בצל. דגימה רשת n×n על תיבת המסלול בגובה הקרקע.
export function pathShadowFraction(path: SceneObject, sun: SunPos, obstacles: SceneObject[], n = 20): number {
  const [px, py, pz] = path.position;
  const [sx, , sz] = path.size;
  let inShadow = 0;
  let total = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = px - sx / 2 + ((i + 0.5) / n) * sx;
      const z = pz - sz / 2 + ((j + 0.5) / n) * sz;
      total++;
      if (pointInShadow([x, py, z], sun, obstacles)) inShadow++;
    }
  }
  return total === 0 ? 0 : inShadow / total;
}
