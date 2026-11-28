import { useMemo, useState } from "react";
import { BackButton } from "../components/Shell";
import { Button, Output } from "../components/ui";
import { RealSiteScene, type LayerVisibility, type RealModel, type ShadowOverlay } from "../scene/RealSiteScene";
import { groundShadowGrid } from "../engine/shadow-map";
import { sunPosition } from "../engine/sun";
import { distancePointToPolygon, pointInPolygon, polygonArea } from "../engine/ideal";
import data from "../data/cases/tik-1887-model.generated.json";
import { CASE_1887 } from "../data/cases/naot-sapir-1887";

// הנחה מוצהרת: מרחק הקרבה בין עץ למבנה. לא אושר על ידי מומחה. מסומנת בכל מקום שהיא משפיעה.
const ASSUMED_CLEARANCE_M = 2;
const ASSUMED_BUILDING_HEIGHT_M = 12;

export function Model1887() {
  const [layers, setLayers] = useState<LayerVisibility>({ buildings: true, trees: true, hydrants: true, lamps: true, fire: true, conflictsOnly: false });

  const model: RealModel = useMemo(() => {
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
    // הקונפליקטים נבדקים לעצים המוצעים בלבד, כמו במנוע המודל האידיאלי
    const conflictTreeIds = new Set(
      trees
        .filter((t) => t.kind === "proposed")
        .filter((t) => buildings.some((b) => pointInPolygon(t, b.polygon) || distancePointToPolygon(t, b.polygon) < t.diameterM / 2 + ASSUMED_CLEARANCE_M))
        .map((t) => t.id),
    );
    return { buildings, trees, hydrants: data.water.hydrants, lamps: data.lamps, fire: data.fire, conflictTreeIds };
  }, []);

  // שמש: יום 80 (21 במרץ) וקו רוחב 31.8, הנחה מוצהרת. שעה סולרית נבחרת בסליידר.
  const [hour, setHour] = useState(12);
  const [showShadow, setShowShadow] = useState(true);
  const shadow: ShadowOverlay = useMemo(() => {
    if (!showShadow) return null;
    const n = 140;
    const cellM = 2;
    const grid = groundShadowGrid(
      model.buildings.map((b) => ({ polygon: b.polygon, heightM: b.heightM })),
      sunPosition(80, hour, 31.8),
      n,
      cellM,
    );
    return { grid, n, cellM };
  }, [model, hour, showShadow]);

  const set = (k: keyof LayerVisibility) => setLayers((s) => ({ ...s, [k]: !s[k] }));
  const conflictCount = model.conflictTreeIds.size;
  const builtArea = model.buildings.reduce((s, b) => s + polygonArea(b.polygon), 0);

  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">נאות ספיר, מודל תלת-ממדי אמיתי</h1>
      <p className="text-sm text-[var(--color-gray)]">
        הגיאומטריה מ-PLANS-GH (קומיט {data.sourceCommit}). ההנחות מסומנות: מרחק הקרבה {ASSUMED_CLEARANCE_M} מ', וגובה מבנה {ASSUMED_BUILDING_HEIGHT_M} מ' במבנה ללא מגדל מזוהה. לא אושרו על ידי מומחה.
      </p>

      <RealSiteScene model={model} layers={layers} shadow={shadow} />

      <div className="space-y-2">
        <label className="block text-sm" htmlFor="hour">שעה סולרית: {hour.toFixed(1)} (הנחה: 21 במרץ, קו רוחב 31.8)</label>
        <input id="hour" type="range" min={6} max={18} step={0.5} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full" />
        <Button variant={showShadow ? "primary" : "secondary"} aria-pressed={showShadow} onClick={() => setShowShadow((v) => !v)}>הצג צל מהמבנים</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Output label="מבנים" value={model.buildings.length} />
        <Output label="עצים מוצעים" value={data.trees.proposed.length.toLocaleString("he-IL")} />
        <Output label="קונפליקטים עץ-מבנה (הנחה)" value={conflictCount} note={`מרחק הקרבה ${ASSUMED_CLEARANCE_M} מ' (הנחה)`} />
        <Output label={'שטח מבנים (מ"ר)'} value={Math.round(builtArea).toLocaleString("he-IL")} note={`מניפסט: ${CASE_1887.counts.buildingAreaM2.toLocaleString("he-IL")}`} />
      </div>

      <div className="space-y-2">
        <h2 className="font-medium">שכבות (לחיצה מפעילה או מכבה)</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="שכבות">
          <Button variant={layers.buildings ? "primary" : "secondary"} aria-pressed={layers.buildings} onClick={() => set("buildings")}>מבנים</Button>
          <Button variant={layers.trees ? "primary" : "secondary"} aria-pressed={layers.trees} onClick={() => set("trees")}>עצים</Button>
          <Button variant={layers.hydrants ? "primary" : "secondary"} aria-pressed={layers.hydrants} onClick={() => set("hydrants")}>הידרנטים</Button>
          <Button variant={layers.lamps ? "primary" : "secondary"} aria-pressed={layers.lamps} onClick={() => set("lamps")}>תאורה</Button>
          <Button variant={layers.fire ? "primary" : "secondary"} aria-pressed={layers.fire} onClick={() => set("fire")}>רחבות כיבוי</Button>
          <Button variant={layers.conflictsOnly ? "primary" : "quiet"} aria-pressed={layers.conflictsOnly} onClick={() => set("conflictsOnly")}>הצג קונפליקטים בלבד</Button>
        </div>
        <p className="text-xs text-[var(--color-gray)]">עץ באדום = קונפליקט לפי ההנחה. גובה מגדל לפי תחתית המגדל במודל המקור.</p>
      </div>
    </section>
  );
}
