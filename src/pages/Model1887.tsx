import { useMemo, useState } from "react";
import { BackButton } from "../components/Shell";
import { Button, Output } from "../components/ui";
import { RealSiteScene, type LayerVisibility, type Marker, type RealModel, type ShadowOverlay } from "../scene/RealSiteScene";
import { IDEAS } from "../data/ideas";
import { allPlacements, type GeoInput } from "../engine/ideas-geo";
import { CATEGORY_COLOR, DOMAIN_CATEGORY } from "../data/infra-visual";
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

  // הצעות בין שכבות: מיקומים מחושבים מהנתונים, ורק הצעות שמופיעות כמיקום מוצגות במרחב
  const geo: GeoInput = useMemo(
    () => ({
      benches: data.benches,
      lamps: data.lamps,
      trees: [...data.trees.proposed, ...data.trees.existingPreserved].map((t) => ({ x: t.x, y: t.y })),
      entries: data.entries,
      wasteLifts: data.wasteLifts,
      buildings: model.buildings.map((b) => ({ polygon: b.polygon, heightM: b.heightM })),
    }),
    [model],
  );
  const placements = useMemo(() => allPlacements(geo), [geo]);
  const [activeIdeas, setActiveIdeas] = useState<Set<string>>(new Set());
  const toggleIdea = (id: string) =>
    setActiveIdeas((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const markers: Marker[] = useMemo(
    () =>
      placements
        .filter((p) => activeIdeas.has(p.ideaId))
        .map((p) => {
          const idea = IDEAS.find((i) => i.id === p.ideaId)!;
          return { x: p.x, y: p.y, color: CATEGORY_COLOR[DOMAIN_CATEGORY[idea.layers[0]]], label: p.label };
        }),
    [placements, activeIdeas],
  );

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

      <RealSiteScene model={model} layers={layers} shadow={shadow} markers={markers} />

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
    
      <div className="space-y-3">
        <h2 className="font-medium">רעיונות בין שכבות</h2>
        <p className="text-xs text-[var(--gray-4)]">
          הצעות תכנוניות, לא מאומתות. מיקום מחושב מהנתונים כשניתן. רעיון בלי מיקום במודל מסומן.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {IDEAS.map((idea) => {
            const count = placements.filter((p) => p.ideaId === idea.id).length;
            const on = activeIdeas.has(idea.id);
            const color = CATEGORY_COLOR[DOMAIN_CATEGORY[idea.layers[0]]];
            return (
              <div key={idea.id} className="border border-[var(--gray-2)] p-3 space-y-2 text-sm" style={{ borderRightWidth: 4, borderRightColor: color }}>
                <div className="font-medium">{idea.directive}</div>
                <p className="text-xs text-[var(--gray-4)]">{idea.rationale}</p>
                <p className="text-xs"><span className="insight">לאימות:</span> {idea.verify}</p>
                {idea.kind === "computed" ? (
                  <Button variant={on ? "primary" : "secondary"} aria-pressed={on} onClick={() => toggleIdea(idea.id)}>
                    {on ? "הסתר במודל" : `הצג במודל (${count})`}
                  </Button>
                ) : (
                  <p className="text-xs text-[var(--gray-4)]">{idea.note}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
</section>
  );
}
