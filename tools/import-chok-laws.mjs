// מייבא את מאגר חוקי ההתנהגות מהריפו ChokTarbut-GH לקובץ JSON מקומי.
// שימוש: node tools/import-chok-laws.mjs <נתיב לשורש ChokTarbut-GH> <commit>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const [root, commit = "unknown"] = process.argv.slice(2);
if (!root) throw new Error("חסר נתיב לשורש הריפו");
const dataDir = path.join(root, "src/data");
const req = createRequire(import.meta.url);

function loadTs(file, cache) {
  const src = fs.readFileSync(path.join(dataDir, file), "utf8");
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  const local = (spec) => {
    if (spec.startsWith("../")) return {}; // טיפוסים בלבד
    const key = spec.replace("./", "").replace(".ts", "");
    if (!cache[key]) cache[key] = loadTs(key + ".ts", cache);
    return cache[key];
  };
  new Function("exports", "require", "module", js)(mod.exports, local, mod);
  return mod.exports;
}

const cache = {};
const classic = loadTs("laws-classic.ts", cache);
const science = loadTs("laws-science.ts", cache);
const main = loadTs("laws.ts", cache);

const byId = new Map();
for (const law of [...(main.INITIAL_LAWS ?? []), ...(classic.CLASSIC_LAWS ?? []), ...(science.SCIENCE_LAWS ?? [])]) {
  if (!byId.has(law.id)) byId.set(law.id, law);
}

const laws = [...byId.values()].map((l) => ({
  id: l.id,
  name: l.name,
  nameEn: l.name_en ?? null,
  domain: l.domain,
  definition: l.definition,
  mechanism: l.mechanism,
  evidenceStrength: l.evidence_strength,
  correlations: l.correlations ?? [],
  source: l.source,
  sourceRepo: "Anat1969/ChokTarbut-GH",
  sourceCommit: commit,
}));

const out = path.join(process.cwd(), "src/data/external/chok-laws.json");
fs.writeFileSync(out, JSON.stringify({ count: laws.length, laws }, null, 2) + "\n", "utf8");
console.log(`נכתבו ${laws.length} חוקים אל ${out}`);
