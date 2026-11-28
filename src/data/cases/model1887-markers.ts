// מיקומי הצעות במודל נאות ספיר, לשימוש בכל מסך. מחושב מהנתונים.
import { allPlacements, type GeoInput, type Placement } from "../../engine/ideas-geo";
import { IDEAS } from "../ideas";
import data from "./tik-1887-model.generated.json";
import { buildModel1887View } from "./model1887-view";

export function geoInput1887(): GeoInput {
  const { model } = buildModel1887View();
  return {
    benches: data.benches,
    lamps: data.lamps,
    trees: [...data.trees.proposed, ...data.trees.existingPreserved].map((t) => ({ x: t.x, y: t.y })),
    entries: data.entries,
    wasteLifts: data.wasteLifts,
    buildings: model.buildings.map((b) => ({ polygon: b.polygon, heightM: b.heightM })),
  };
}

export function allMarkers1887(): Placement[] {
  return allPlacements(geoInput1887());
}

// הצעות שמתאימות לבחירה: זוג שכבות = הצעות בדיוק לזוג הזה. שכבה בודדת = כל ההצעות שלה.
export function ideaIdsFor(layers: string[]): Set<string> {
  if (layers.length === 2) {
    const [a, b] = [...layers].sort();
    return new Set(IDEAS.filter((i) => [...i.layers].sort().join("|") === [a, b].join("|")).map((i) => i.id));
  }
  return new Set(IDEAS.filter((i) => layers.some((l) => i.layers.includes(l))).map((i) => i.id));
}

export function placementsForLayers(placements: Placement[], layers: string[]): Placement[] {
  const ids = ideaIdsFor(layers);
  return placements.filter((p) => ids.has(p.ideaId));
}
