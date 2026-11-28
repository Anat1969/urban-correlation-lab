import { useState } from "react";
import { BackButton } from "../components/Shell";
import { ATLAS } from "../data/atlas";
import { CORRELATIONS } from "../data/graph";
import { CHOK_LAWS } from "../data/external";

export function Knowledge() {
  const [cardId, setCardId] = useState<string | null>(null);
  const [linkId, setLinkId] = useState<string | null>(null);
  const card = ATLAS.find((c) => c.id === cardId);
  const link = CORRELATIONS.find((c) => c.id === linkId);
  const name = (id: string) => ATLAS.find((c) => c.id === id)?.domain ?? id;
  const sourceOf = (id: string) => ATLAS.find((c) => c.id === id)?.source ?? "חסר";
  const verifiedOf = (id: string) => ATLAS.find((c) => c.id === id)?.verification ?? "לא אומת";

  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">ידע וקורלציות</h1>
      <p className="text-sm text-[var(--color-gray)]">
        אטלס זרע של שלוש משפחות. כל כלל מסומן כלא מאומת עד שייבדק. אין כאן תקנים או נתונים עירוניים.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <h2 className="font-medium">כרטיסי ידע</h2>
          <ul className="space-y-2">
            {ATLAS.map((c) => (
              <li key={c.id}>
                <button
                  className={`w-full border p-3 text-right ${cardId === c.id ? "border-[var(--color-burgundy)]" : "border-[var(--color-line)]"}`}
                  onClick={() => setCardId(c.id)}
                  aria-pressed={cardId === c.id}
                >
                  <span className="font-medium">{c.domain}</span>
                  <span className="block text-sm">{c.principle}</span>
                </button>
              </li>
            ))}
          </ul>
          {card && (
            <dl className="space-y-2 border border-[var(--color-line)] p-4 text-sm">
              <div><dt className="font-medium">כלל אצבע</dt><dd>{card.ruleOfThumb}</dd></div>
              <div><dt className="font-medium">למה</dt><dd>{card.why}</dd></div>
              <div><dt className="font-medium">פרמטרים</dt><dd>{card.parameters}</dd></div>
              <div><dt className="font-medium">חריגים</dt><dd>{card.exceptions}</dd></div>
              <div><dt className="font-medium">תנאי כשל</dt><dd>{card.failureCondition}</dd></div>
              <div><dt className="font-medium">מקור</dt><dd>{card.source}</dd></div>
              <div><dt className="font-medium">תוקף</dt><dd>{card.validity}, {card.verification}</dd></div>
            </dl>
          )}
        </div>

        <div className="space-y-2">
          <h2 className="font-medium">קורלציות</h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-right">
                <th className="py-2">מ</th>
                <th>אל</th>
                <th>סיווג</th>
              </tr>
            </thead>
            <tbody>
              {CORRELATIONS.map((c) => (
                <tr key={c.id} className="border-b border-[var(--color-line)]">
                  <td className="py-2">{name(c.from)}</td>
                  <td>{name(c.to)}</td>
                  <td>
                    <button className="underline" onClick={() => setLinkId(c.id)} aria-pressed={linkId === c.id}>
                      {c.classification}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {link && (
            <div className="space-y-2 border border-[var(--color-line)] p-4 text-sm">
              <p><span className="font-medium">מנגנון:</span> {link.mechanism}</p>
              <p><span className="font-medium">צפוי:</span> {link.expected}</p>
              <p><span className="font-medium">תנאים:</span> {link.conditions}</p>
              <p><span className="font-medium">סיכון:</span> {link.risk}</p>
              <p><span className="font-medium">חתך להמחשה:</span> {link.sectionRef}</p>
              <p><span className="font-medium">רעיון:</span> {link.idea}</p>
              <div className="border-t border-[var(--color-line)] pt-2">
                <p><span className="font-medium">מקור ואימות:</span></p>
                <ul className="list-disc pr-5">
                  <li>{name(link.from)}: {sourceOf(link.from)}, {verifiedOf(link.from)}</li>
                  <li>{name(link.to)}: {sourceOf(link.to)}, {verifiedOf(link.to)}</li>
                </ul>
                <p className="mt-2"><span className="font-medium">תחולה:</span> {verifiedOf(link.from) === "אומת" && verifiedOf(link.to) === "אומת" ? "ניתן לבדיקה לפי התנאים" : "לא ניתן לקבוע חוקיות: הכללים לא אומתו"}</p>
              </div>
              <p className="text-[var(--color-gray)]">סיווג: {link.classification}. זו השערה לבדיקה, לא תוצאה.</p>
            </div>
          )}
        </div>
      </div>
    
      <div className="space-y-2">
        <h2 className="font-medium">חוקי התנהגות מהמאגר ({CHOK_LAWS.length})</h2>
        <p className="text-sm text-[var(--color-gray)]">
          מיובאים מ-ChokTarbut-GH. כל חוק הוא טענה של המקור, ולא אומת על ידינו. דרגת הראיות היא כפי שנרשמה במקור.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-right">
                <th className="py-2">חוק</th><th>תחומים</th><th>דרגת ראיות (1 עד 5)</th><th>קשרים</th>
              </tr>
            </thead>
            <tbody>
              {CHOK_LAWS.map((l) => (
                <tr key={l.id} className="border-b border-[var(--color-line)]">
                  <td className="py-2">{l.name}</td>
                  <td>{l.domain.join(", ")}</td>
                  <td>{l.evidenceStrength}</td>
                  <td>{l.correlations.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
</section>
  );
}
