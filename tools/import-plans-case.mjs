// מייבא תיק תכנון מהריפו PLANS-GH לקובץ JSON מסווג: טקסט ההוראות עם ציטוט, טבלה 5, מבנים, חניה וממצאים.
// שימוש: node tools/import-plans-case.mjs <שורש PLANS-GH> <תיק> <commit>
import fs from "node:fs";
import path from "node:path";

const [root, tik, commit = "unknown"] = process.argv.slice(2);
if (!root || !tik) throw new Error("חסר שורש הריפו או מספר התיק");
const read = (rel, fallback = null) => {
  const f = path.join(root, rel);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : fallback;
};

const taba = read(`data/taba/${tik}.json`, { taba: null, requirements: [] });
const table5 = read(`data/table5/${tik}.json`, { rows: [] });
const siteplan = read(`data/siteplan/${tik}.json`, {});
const manifest = read(`layers/${tik}/source.json`, {});

// שורות טבלה 5 לפי מגרש, בלי שורות סיכום
const lots = table5.rows
  .filter((r) => !r.total_row)
  .map((r) => ({
    lot: r.lot,
    use: r.use,
    zone: r.zone ?? null,
    lotSizeM2: r.lotSize ?? null,
    units: r.units ?? null,
    totalAreaM2: r.total ?? null,
    coverage: r.coverage ?? null,
    heightM: r.height ?? null,
    floorsAbove: r.floorsAbove ?? null,
    floorsBelow: r.floorsBelow ?? null,
    classification: "עובדה",
  }));

const out = {
  tik,
  title: siteplan.title ?? manifest.title ?? null,
  plan: taba.taba,
  sourceRepo: "Anat1969/PLANS-GH",
  sourceCommit: commit,
  sourceFiles: [`data/taba/${tik}.json`, `data/table5/${tik}.json`, `data/siteplan/${tik}.json`, `layers/${tik}/source.json`],
  requirements: taba.requirements.map((r) => ({
    id: r.id,
    topic: r.topic,
    stage: r.stage,
    text: r.text,
    quote: r.quote,
    section: r.section,
    page: r.page,
    classification: "עובדה",
  })),
  lots,
  buildings: (siteplan.buildings ?? []).map((b) => ({
    id: b.id,
    lot: b.lot,
    floors: b.floors,
    ground: b.ground ?? null,
    roof: b.roof ?? null,
    classification: "עובדה",
  })),
  parking: siteplan.parking ?? null,
  findings: (siteplan.findings ?? []).map((f) => ({ title: f.t, detail: f.sub, status: f.st, note: f.note })),
  counts: manifest.counts ?? null,
};

const dest = path.join(process.cwd(), `src/data/cases/tik-${tik}.generated.json`);
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + "\n", "utf8");
console.log(`נכתב ${dest}: ${out.requirements.length} דרישות, ${out.lots.length} שורות טבלה, ${out.buildings.length} מבנים`);
