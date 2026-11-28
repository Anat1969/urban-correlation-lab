import { BackButton } from "../components/Shell";
import { DECISION_RECORDS } from "../data/decisions";

export function Decisions() {
  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">החלטות</h1>
      <p className="text-sm text-[var(--color-gray)]">רשומות מתוך DECISIONS.md. סטטוס כפי שמופיע שם.</p>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-right">
            <th className="py-2">מזהה</th><th>נושא</th><th>סטטוס</th>
          </tr>
        </thead>
        <tbody>
          {DECISION_RECORDS.map((d) => (
            <tr key={d.id} className="border-b border-[var(--color-line)]">
              <td className="py-2">{d.id}</td><td>{d.title}</td><td>{d.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
