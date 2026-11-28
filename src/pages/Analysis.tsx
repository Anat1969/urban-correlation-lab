import { useState } from "react";
import { BackButton } from "../components/Shell";
import { draftOpinion, measure, requirements, type Scenario } from "../engine/analysis";

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "IDEAL", label: "אידיאל" },
  { id: "POTENTIAL", label: "פוטנציאל" },
  { id: "PROPOSED", label: "מוצע" },
  { id: "OPTIMIZED", label: "חלופה ב'" },
];

const RESULT_LABEL = { pass: "עבר", fail: "נכשל", unknown: "לא נבדק" } as const;

export function Analysis() {
  const [scenario, setScenario] = useState<Scenario>("PROPOSED");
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

      <div className="border border-[var(--color-line)] p-4 text-sm">
        <h2 className="mb-2 font-medium">טיוטת חוות דעת</h2>
        <p>{draftOpinion(scenario)}</p>
      </div>
    </section>
  );
}
