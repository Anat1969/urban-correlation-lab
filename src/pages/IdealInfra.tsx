import { useMemo, useState } from "react";
import { BackButton } from "../components/Shell";
import { Button, QA } from "../components/ui";
import { DOMAINS, buildEdges, domainName, narrate, triangles } from "../data/infra";

// מצב אידיאלי של התשתיות: שאלות לבדיקה לכל תחום, מטריצת ממשקים, זוגות ושלשות עם סיפור.
// אין כאן כללי אצבע מאומתים. מה שמוצג מסומן לפי מקורו.
export function IdealInfra() {
  const edges = useMemo(() => buildEdges(), []);
  const tris = useMemo(() => triangles(edges), [edges]);
  const [pair, setPair] = useState<[string, string] | null>(null);
  const [focus, setFocus] = useState<string | null>(null);

  const shownDomains = focus ? DOMAINS.filter((d) => d.id === focus) : DOMAINS;
  const pairEdge = pair ? edges.find((e) => [e.a, e.b].sort().join("|") === [...pair].sort().join("|")) : undefined;

  const cell = (a: string, b: string) => {
    if (a === b) return "";
    const e = edges.find((x) => [x.a, x.b].sort().join("|") === [a, b].sort().join("|"));
    if (!e) return "";
    return e.declaredBy === "שניהם" ? "ד" : "ח";
  };

  return (
    <section className="space-y-8">
      <BackButton />
      <h1 className="text-2xl font-bold">מצב אידיאלי של התשתיות</h1>
      <p className="text-sm text-[var(--color-gray)]">
        מקור: docs/02 (זרע מחקר). שאלות לבדיקה, לא כללי אצבע מאומתים. ממשקים כפי שהוצהרו במסמך.
        "ד" = הדדי (שני התחומים מצהירים). "ח" = חד-צדדי (רק אחד מצהיר).
      </p>

      <div className="space-y-3">
        <h2 className="font-medium">1. שאלות לבדיקה לכל תשתית</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="סינון תחום">
          <Button variant={focus === null ? "primary" : "secondary"} aria-pressed={focus === null} onClick={() => setFocus(null)}>הכול</Button>
          {DOMAINS.map((d) => (
            <Button key={d.id} variant={focus === d.id ? "primary" : "secondary"} aria-pressed={focus === d.id} onClick={() => setFocus(d.id)}>{d.name}</Button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {shownDomains.map((d) => (
            <div key={d.id} className="border border-[var(--color-line)] p-3 text-sm space-y-2">
              <div className="font-medium">{d.name}</div>
              <QA question="שאלות לבדיקה" answer={d.checks.join(", ")} />
              <QA question="ממשקים שהוצהרו" answer={d.declares.join(", ")} />
              <p className="text-xs text-[var(--color-gray)]">כללי אצבע: לא נכתבו. דורש מומחה.</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-medium">2. טבלת ממשקים בין תשתיות</h2>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse">
            <thead>
              <tr>
                <th className="p-1 text-right">תחום</th>
                {DOMAINS.map((d) => (
                  <th key={d.id} className="p-1 align-bottom" title={d.name}><span style={{ writingMode: "vertical-rl" }}>{d.name}</span></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DOMAINS.map((row) => (
                <tr key={row.id} className="border-t border-[var(--color-line)]">
                  <td className="p-1 font-medium">{row.name}</td>
                  {DOMAINS.map((col) => (
                    <td key={col.id} className="p-1 text-center">
                      <button
                        className="min-w-6 px-1 font-bold text-[var(--color-burgundy)] underline-offset-2 hover:underline"
                        aria-label={`${row.name} ו${col.name}: ${cell(row.id, col.id) || "אין ממשק"}`}
                        onClick={() => setPair([row.id, col.id])}
                      >
                        {cell(row.id, col.id)}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pair && (
          <QA
            question={`${domainName(pair[0])} ו${domainName(pair[1])}`}
            answer={pair[0] === pair[1] ? "" : narrate([pair[0], pair[1]], edges) + (pairEdge ? "" : " אין ממשק מוצהר.")}
          />
        )}
      </div>

      <div className="space-y-3">
        <h2 className="font-medium">3. שלשות: שלושה תחומים שכולם מחוברים זה לזה ({tris.length})</h2>
        <ul className="space-y-2 text-sm">
          {tris.slice(0, 12).map((t) => (
            <li key={t.join("-")} className="border-r-2 border-[var(--color-burgundy)] pr-3">{narrate(t, edges)}</li>
          ))}
        </ul>
        {tris.length === 0 && <p className="text-sm">לא נמצאו שלשות מוצהרות במלואן.</p>}
      </div>

      <div className="space-y-2">
        <h2 className="font-medium">4. המודל התלת-ממדי: אותה מסגרת ואותו מיקום</h2>
        <p className="text-sm">כל תצוגה של נאות ספיר משתמשת באותם קואורדינטות ובאותו מקור (PLANS-GH). לחצו לפתוח את המודל הזה.</p>
        <a href="#/model1887" className="inline-block border border-[var(--color-ink)] px-4 py-2 text-sm font-medium">פתח את המודל התלת-ממדי</a>
      </div>
    </section>
  );
}
