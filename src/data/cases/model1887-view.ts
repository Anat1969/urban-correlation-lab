// מודל נאות ספיר כפי שמוצג במסכים: גיאומטריה אחת לכל המסכים (אותה מסגרת, אותם קואורדינטות).
import data from "./tik-1887-model.generated.json";
import { pointInPolygon, distancePointToPolygon } from "../../engine/ideal";
import type { RealModel } from "../../scene/RealSiteScene";

// הנחות מוצהרות. לא אושרו על ידי מומחה.
export const ASSUMED_CLEARANCE_M = 2;
export const ASSUMED_BUILDING_HEIGHT_M = 12;

export function buildModel1887View(): { model: RealModel } {
  const buildings = data.buildings.map((b) => {
    const tower = data.towers.find((t) => t.lot === b.lot);
    return {
      id: b.id,
      polygon: b.polygon as [number, number][],
      heightM: tower ? tower.topM : ASSUMED_BUILDING_HEIGHT_M,
      assumedHeight: !tower,
    };
  });
  const trees = [
    ...data.trees.proposed.map((t, i) => ({ id: `p${i}`, x: t.x, y: t.y, diameterM: t.diameterM, kind: "proposed" as const })),
    ...data.trees.existingPreserved.map((t, i) => ({ id: `s${i}`, x: t.x, y: t.y, diameterM: t.diameterM, kind: "preserved" as const })),
  ];
  const conflictTreeIds = new Set(
    trees
      .filter((t) => t.kind === "proposed")
      .filter((t) => buildings.some((b) => pointInPolygon(t, b.polygon) || distancePointToPolygon(t, b.polygon) < t.diameterM / 2 + ASSUMED_CLEARANCE_M))
      .map((t) => t.id),
  );
  return {
    model: { buildings, trees, hydrants: data.water.hydrants, lamps: data.lamps, fire: data.fire, conflictTreeIds },
  };
}
