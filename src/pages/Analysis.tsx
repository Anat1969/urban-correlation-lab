import { useState } from "react";
import { BackButton } from "../components/Shell";
import { compare, draftOpinion, measure, requirements, type Scenario } from "../engine/analysis";
import { pathShadowFraction, sunPosition } from "../engine/sun";
import { SITE_OBJECTS } from "../data/synthetic-site";
import { runoffEstimate } from "../engine/estimates";

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "IDEAL", label: "אידיאל" },
  { id: "POTENTIAL", label: "פוטנציאל" },
  { id: "PROPOSED", label: "מוצע" },
  { id: "OPTIMIZED", label: "חלופה ב'" },
];

const RESULT_LABEL = { pass: "עבר", fail: "נכשל", unknown: "לא נבדק" } as const;

export function Analysis() {
  const [scenario, setScenario] = useState<Scenario>("PROPOSED");
  const [hour, setHour] = useState(12);
  const sun = sunPosition(80, hour, 31.8);
  const road = SITE_OBJECTS.find((o) => o.id === "road-1")!;
  const shadow = pathShadowFraction(road, sun, SITE_OBJECTS.filter((o) => o.layer !== "roads" && o.layer !== "water" && o.layer !== "runoff"), 20);
  const metrics = measure(scenario);
  const reqs = requirements(scenario);
  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">חלופות ומדידה</h1>
      <p className="text-sm text-[var(--color-gray)]">נתוני דמה סינתטיים. מדידות גאומטריות בלבד, לא חישוב הנדסי.</p>

      <div role="tablist" aria-label="תרחיש" className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={scenario === s.id}
            onClick={() => setScenario(s.id)}
            className={`px-3 py-2 text-sm ${scenario === s.id ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "border border-[var(--color-line)]"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="mb-2 font-medium">מדדים</h2>
          <ul className="space-y-2 text-sm">
            {metrics.map((m) => (
              <li key={m.id} className="border border-[var(--color-line)] p-3">
                {m.label}: <span className="font-bold">{m.value === null ? "אין מדידה" : `${m.value} ${m.unit}`}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-medium">דרישות (לא מקוזזות)</h2>
          <ul className="space-y-2 text-sm">
            {reqs.map((r) => (
              <li key={r.id} className="border border-[var(--color-line)] p-3">
                {r.text}: <span className="font-bold">{RESULT_LABEL[r.result]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-2 border border-[var(--color-line)] p-4 text-sm">
        <h2 className="font-medium">אומדן נגר לאירוע גשם (דמה)</h2>
        <p>
          {runoffEstimate([
            { id: "גג ומשטחים אטומים", areaM2: 1200, runoffCoefficient: 0.9, assumed: true },
            { id: "דשא וגינון", areaM2: 800, runoffCoefficient: 0.2, assumed: true },
          ], 30).totalM3} מ"ק (אומדן). המקדמים הם הנחות לתצוגה, לא ערכים תקניים.
        </p>
      </div>

      <div className="space-y-2 border border-[var(--color-line)] p-4 text-sm">
        <h2 className="font-medium">צל על מסלול הדרך (חישוב גאומטרי)</h2>
        <label className="block">
          שעה סולרית: {hour.toFixed(1)}
          <input type="range" min={6} max={18} step={0.5} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full" />
        </label>
        <p>
          גובה שמש {sun.elevationDeg.toFixed(1)} מעלות. שבר הדרך בצל: <span className="font-bold">{(shadow * 100).toFixed(0)}%</span>.
        </p>
        <p className="text-[var(--color-gray)]">חישוב גאומטרי על מודל דמה, לא סימולציה מאומתת. הנחה: 21 במרץ, קו רוחב 31.8.</p>
      </div>

      <div className="overflow-x-auto">
        <h2 className="mb-2 font-medium">מוצע מול חלופה ב' (ללא סיכום מדדים)</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-right">
              <th className="py-2">מדד</th><th>מוצע</th><th>חלופה ב'</th><th>הפרש</th><th>הערה</th>
            </tr>
          </thead>
          <tbody>
            {compare("PROPOSED", "OPTIMIZED").map((r) => (
              <tr key={r.id} className="border-b border-[var(--color-line)]">
                <td className="py-2">{r.label}</td>
                <td>{r.a ?? "אין מדידה"}</td>
                <td>{r.b ?? "אין מדידה"}</td>
                <td>{r.delta ?? "לא ניתן"}</td>
                <td>{r.note}</td>
              </tr>
            ))}
            <tr className="border-b border-[var(--color-line)]">
              <td className="py-2">צל על מסלול הליכה</td><td colSpan={2}>לא נמדד</td><td>לא ניתן</td><td>צל דורש חישוב לפי שעה ותאריך, שלא בוצע</td>
            </tr>
            <tr className="border-b border-[var(--color-line)]">
              <td className="py-2">נגישות לתחזוקה</td><td colSpan={2}>לא נבדק</td><td>לא ניתן</td><td>לא נבדק בשלב זה</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="border border-[var(--color-line)] p-4 text-sm">
        <h2 className="mb-2 font-medium">טיוטת חוות דעת</h2>
        <p>{draftOpinion(scenario)}</p>
      </div>
    </section>
  );
}
