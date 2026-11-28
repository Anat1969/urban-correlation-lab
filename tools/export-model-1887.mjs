// מייצא את שכבות המודל התלת-ממדי של נאות ספיר (1887) מהריפו PLANS-GH לקובץ JSON מסווג.
// שימוש: node tools/export-model-1887.mjs <שורש PLANS-GH> <commit>
import fs from "node:fs";
import path from "node:path";

const [root, commit = "unknown"] = process.argv.slice(2);
if (!root) throw new Error("חסר שורש הריפו");
const m = JSON.parse(fs.readFileSync(path.join(root, "layers/1887/model.json"), "utf8"));
const man = JSON.parse(fs.readFileSync(path.join(root, "layers/1887/manifest.json"), "utf8"));

// קואורדינטות הטביעות במודל המקור ביחידות של 0.1 מ' (דצימטר): הוכח מול שטח המבנים 6,831 מ"ר בקובץ המניפסט.
const DM = 0.1;
const pairs = (flat) => {
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i] * DM, flat[i + 1] * DM]);
  return out;
};
const pts = (arr, n = 2) => (arr ?? []).map((p) => p.slice(0, n));

const out = {
  tik: "1887",
  units: "m (מקומי, מהמודל המקורי)",
  sourceRepo: "Anat1969/PLANS-GH",
  sourceCommit: commit,
  sourceFiles: ["layers/1887/model.json", "layers/1887/manifest.json"],
  siteAreaM2: man.siteArea ?? null,
  bbox: m.bbox,
  buildings: m.foot.map((f, i) => ({
    id: `foot-${i + 1}`,
    lot: m.footLot?.[i] ?? null,
    polygon: pairs(f),
    classification: "עובדה",
  })),
  towers: m.parts.map((p) => ({ id: p.id, lot: p.lot, floors: p.floors, topM: p.top, classification: "עובדה" })),
  trees: {
    proposed: pts(m.obj.treeNew, 3).map(([x, y, d]) => ({ x, y, diameterM: d })),
    existingPreserved: pts(m.obj.treeOld, 3).map(([x, y, d]) => ({ x, y, diameterM: d })),
    existingOther: pts(m.obj.exTree, 3).map(([x, y, d]) => ({ x, y, diameterM: d })),
    classification: "עובדה",
  },
  water: {
    hydrants: pts(m.obj.hydrant).map(([x, y]) => ({ x, y })),
    manholes: (m.obj.manhole ?? []).map((r) => ({ x: r[0], y: r[1] })),
    classification: "עובדה",
  },
  lamps: pts(m.obj.lamp).map(([x, y]) => ({ x, y })),
  benches: pts(m.obj.bench).map(([x, y]) => ({ x, y })),
  entries: pts(m.obj.entry).map(([x, y]) => ({ x, y })),
  wasteLifts: pts(m.obj.wasteLift).map(([x, y]) => ({ x, y })),
  wasteInlets: pts(m.obj.wasteInlet).map(([x, y]) => ({ x, y })),
  fire: (m.obj.fire ?? []).map((r) => ({ x: r[0], y: r[1], w: r[2], h: r[3], angleRad: r[4] })),
  runoff: man.runoff ?? null,
};

const dest = path.join(process.cwd(), "src/data/cases/tik-1887-model.generated.json");
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + "\n", "utf8");
console.log(`נכתב ${dest}: ${out.buildings.length} מבנים, ${out.trees.proposed.length} עצים מוצעים, ${out.trees.existingPreserved.length} לשימור, ${out.water.hydrants.length} הידרנטים, ${out.lamps.length} תאורה, ${out.fire.length} רחבות כיבוי`);
