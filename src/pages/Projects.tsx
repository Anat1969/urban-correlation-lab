import { BackButton } from "../components/Shell";
import { demoAnalysis, demoSite, formatMetric } from "../data/demo";
import { CONNECTED_SOURCES } from "../data/sources";

export function Projects() {
  const soil = demoAnalysis.metrics.find((m) => m.id === "soil_volume");
  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">פרויקטים</h1>
      <div className="space-y-2">
        <h2 className="font-medium">תיקים וכלים</h2>
        <ul className="grid gap-2 md:grid-cols-3 text-sm">
          <li><a className="block border border-[var(--color-line)] p-3 hover:border-[var(--color-burgundy)]" href="#/case">נאות ספיר, תיק 1887</a></li>
          <li><a className="block border border-[var(--color-line)] p-3 hover:border-[var(--color-burgundy)]" href="#/model">מעבדת שכבות (דמה)</a></li>
          <li><a className="block border border-[var(--color-line)] p-3 hover:border-[var(--color-burgundy)]" href="#/ideal">מצב אידיאלי של התשתיות</a></li>
          <li><a className="block border border-[var(--color-line)] p-3 hover:border-[var(--color-burgundy)]" href="#/knowledge">ידע וקורלציות</a></li>
          <li><a className="block border border-[var(--color-line)] p-3 hover:border-[var(--color-burgundy)]" href="#/analysis">חלופות ומדידה</a></li>
          <li><a className="block border border-[var(--color-line)] p-3 hover:border-[var(--color-burgundy)]" href="#/sources">מקורות מחוברים ({CONNECTED_SOURCES.length})</a></li>
        </ul>
      </div>
      <h2 className="font-medium">פרויקט דמה</h2>
      <div className="border border-[var(--color-line)] p-4 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-medium">{demoAnalysis.projectId}: פרויקט דמה</h2>
          <span className="text-sm text-[var(--color-gray)]">נתונים סינתטיים</span>
        </div>
        <p className="text-sm">
          גרסה {demoAnalysis.revisionId}, תרחיש {demoAnalysis.scenario}. {demoSite.objects.length} אובייקטים במודל הדמה.
        </p>
        <div>
          <h3 className="text-sm font-medium">ממצאים</h3>
          <ul className="list-disc pr-5 text-sm">
            {demoAnalysis.findings.map((f) => (
              <li key={f.id}>
                <span className="font-bold">{f.status === "hypothesis" ? "השערה" : f.status}</span>: {f.statement}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-medium">מדד</h3>
          <p className="text-sm">
            נפח קרקע זמין: <span className="font-bold">{formatMetric(soil?.value ?? null, soil?.unit ?? "")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
