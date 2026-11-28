import { BackButton } from "../components/Shell";
import { CASE_1887 } from "../data/cases/naot-sapir-1887";

const CLASS_LABEL = { "עובדה": "עובדה", "פרשנות": "פרשנות", "הנחה": "הנחה" } as const;
const STATUS_LABEL = { no: "לא תואם", na: "לא רלוונטי כרגע" } as const;

export function CaseNaot() {
  const c = CASE_1887;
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
    </section>
  );
}
