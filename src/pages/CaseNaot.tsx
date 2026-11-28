import { BackButton } from "../components/Shell";
import { CASE_1887 } from "../data/cases/naot-sapir-1887";
import full from "../data/cases/tik-1887.generated.json";
import { compareScenarios } from "../engine/case-compare";
import { evaluateIdeal } from "../engine/ideal";
import model1887 from "../data/cases/tik-1887-model.generated.json";
import { useState } from "react";

const CLASS_LABEL = { "עובדה": "עובדה", "פרשנות": "פרשנות", "הנחה": "הנחה" } as const;
const STATUS_LABEL = { no: "לא תואם", na: "לא רלוונטי כרגע" } as const;

export function CaseNaot() {
  const c = CASE_1887;
  const [topic, setTopic] = useState<string>("הכול");
  const topics = ["הכול", ...Array.from(new Set(full.requirements.map((r) => r.topic)))];
  const shown = full.requirements.filter((r) => topic === "הכול" || r.topic === topic);
  const criteria = evaluateIdeal({
    buildings: model1887.buildings.map((b) => ({ id: b.id, polygon: b.polygon.map(([x, y]) => [x, y] as [number, number]) })),
    trees: model1887.trees.proposed,
    hydrants: model1887.water.hydrants,
    lamps: model1887.lamps,
    fire: model1887.fire.map((f) => ({ x: f.x, y: f.y, w: f.w, h: f.h, angleRad: f.angleRad })),
    runoff: model1887.runoff ? { share: model1887.runoff.share, targetShare: 0.75, volume: model1887.runoff.volume } : null,
    siteAreaM2: model1887.siteAreaM2,
  });
  const scenarios = compareScenarios(full.lots, full.parking!, c.units.designBookletTotal, c.units.planTotal);
  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">{c.title}, תיק {c.tik}</h1>
      <p className="text-sm text-[var(--color-gray)]">
        תב"ע {c.plan}. מקור: {c.source}. נתונים מועתקים מהריפו PLANS-GH ({c.sourceRevision}), לא נבדקו מחדש מול המסמך המקורי.
      </p>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="border border-[var(--color-line)] p-3"><div className="text-sm text-[var(--color-gray)]">מבנים</div><div className="text-xl font-bold">{c.counts.buildings}</div></div>
        <div className="border border-[var(--color-line)] p-3"><div className="text-sm text-[var(--color-gray)]">עצים בסקר</div><div className="text-xl font-bold">{c.counts.treesSurveyed}</div></div>
        <div className="border border-[var(--color-line)] p-3"><div className="text-sm text-[var(--color-gray)]">יח"ד בתוכנית</div><div className="text-xl font-bold">{c.units.planTotal}</div></div>
        <div className="border border-[var(--color-line)] p-3"><div className="text-sm text-[var(--color-gray)]">חניות נדרשות</div><div className="text-xl font-bold">{c.parking.required}</div></div>
      </div>

      <div className="overflow-x-auto">
        <h2 className="mb-2 font-medium">מבנים</h2>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[var(--color-line)] text-right"><th className="py-2">מבנה</th><th>מגרש</th><th>קומות</th><th>קרקע (מ')</th><th>סיווג</th></tr></thead>
          <tbody>
            {c.buildings.map((b) => (
              <tr key={b.id} className="border-b border-[var(--color-line)]">
                <td className="py-2">{b.id}</td><td>{b.lot}</td><td>{b.floors}</td><td>{b.ground.toFixed(2)}</td><td>{CLASS_LABEL[b.classification]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-2 font-medium">ממצאים</h2>
        <ul className="space-y-2 text-sm">
          {c.findings.map((f) => (
            <li key={f.id} className="border border-[var(--color-line)] p-3">
              <div className="font-medium">{f.title}: <span className="font-bold">{STATUS_LABEL[f.status]}</span></div>
              <div>{f.detail}</div>
              <div className="text-[var(--color-gray)]">פעולה: {f.requested}</div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="mb-2 font-medium">שאלות פתוחות</h2>
        <ul className="list-disc pr-5 text-sm">
          {c.openQuestions.map((q) => <li key={q}>{q}</li>)}
        </ul>
      </div>
    
      <div className="space-y-2">
        <h2 className="font-medium">השוואת תרחישים (מקור מלא, {full.plan})</h2>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[var(--color-line)] text-right"><th className="py-2">תרחיש</th><th>יח"ד</th><th>שטח מגורים (מ"ר)</th><th>חניות נדרשות</th><th>חניות מוצעות</th></tr></thead>
          <tbody>
            {scenarios.map((sc) => (
              <tr key={sc.id} className="border-b border-[var(--color-line)]">
                <td className="py-2">{sc.label}</td><td>{sc.units}</td><td>{sc.residentialAreaM2.toLocaleString("he-IL")}</td><td>{sc.parkingRequired}</td><td>{sc.parkingProposed}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {scenarios.map((sc) => (
          <p key={sc.id + "a"} className="text-xs text-[var(--color-gray)]">{sc.label}: {sc.assumptions.join(" ")}</p>
        ))}
      </div>

      <div className="space-y-2">
        <h2 className="font-medium">הוראות התכנית ({full.requirements.length}), עם ציטוט ומקור</h2>
        <div role="group" aria-label="סינון לפי נושא" className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <button key={t} aria-pressed={topic === t} onClick={() => setTopic(t)} className={`px-2 py-1 text-xs ${topic === t ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "border border-[var(--color-line)]"}`}>{t}</button>
          ))}
        </div>
        <ul className="space-y-2 text-sm">
          {shown.map((r) => (
            <li key={r.id} className="border border-[var(--color-line)] p-3">
              <div className="font-medium">{r.topic}, סעיף {r.section} (עמ' {r.page})</div>
              <div>{r.text}</div>
              <div className="text-xs text-[var(--color-gray)]">ציטוט: {r.quote}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <h2 className="font-medium">מודל אידיאלי מול המוצע: לכל שכבה יעד, ובין שכבות קונפליקטים</h2>
        <p className="text-xs text-[var(--color-gray)]">יעד "מקור" נלקח מהמסמך. יעד "הנחה" טעון כיול מול מומחים. סטטוס "לא נמדד" אינו הצלחה.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[var(--color-line)] text-right"><th className="py-2">שכבה</th><th>קריטריון</th><th>יעד</th><th>מדידה</th><th>סטטוס</th><th>בסיס</th></tr></thead>
            <tbody>
              {criteria.map((r) => (
                <tr key={r.criterion} className="border-b border-[var(--color-line)] align-top">
                  <td className="py-2">{r.layer}</td><td>{r.criterion}</td><td>{r.target}</td><td>{r.measured}</td>
                  <td>{r.status === "met" ? "עובר" : r.status === "conflict" ? "קונפליקט" : "לא נמדד"}</td><td>{r.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
</section>
  );
}
