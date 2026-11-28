import { useMemo, useState } from "react";
import { BackButton } from "../components/Shell";
import { Button, QA } from "../components/ui";
import { DOMAINS, buildEdges, domainName, narrate, triangles, type Edge } from "../data/infra";
import { CATEGORY_COLOR, CATEGORY_LABEL, DOMAIN_CATEGORY, circleLayout } from "../data/infra-visual";
import { IDEAS } from "../data/ideas";

// מצב אידיאלי של התשתיות. לחיצה על שילוב בטבלה או בגרף פותחת פרטים בצד המסך.
// כל מה שמוצג מסומן לפי מקורו: docs/02 בלבד, שאלות לבדיקה ולא כללי אצבע מאומתים.
export function IdealInfra() {
  const edges = useMemo(() => buildEdges(), []);
  const tris = useMemo(() => triangles(edges), [edges]);
  const ids = DOMAINS.map((d) => d.id);
  const pos = useMemo(() => circleLayout(ids, 190, 250, 250), [ids]);
  const [sel, setSel] = useState<[string, string] | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [triIdx, setTriIdx] = useState<number | null>(null);

  const findEdge = (a: string, b: string): Edge | undefined =>
    edges.find((e) => [e.a, e.b].sort().join("|") === [a, b].sort().join("|"));
  const selEdge = sel ? findEdge(sel[0], sel[1]) : undefined;
  const activeTri = triIdx !== null ? tris[triIdx] : null;
  const isHighlighted = (e: Edge) =>
    (activeTri && activeTri.includes(e.a) && activeTri.includes(e.b)) ||
    (sel && [e.a, e.b].sort().join("|") === [...sel].sort().join("|")) ||
    false;

  const ideaCount = (a: string, b: string) =>
    IDEAS.filter((i) => [i.layers[0], i.layers[1]].sort().join("|") === [a, b].sort().join("|")).length;

  const cellMark = (a: string, b: string) => {
    if (a === b) return "";
    const e = findEdge(a, b);
    if (!e) return "";
    return e.declaredBy === "שניהם" ? "הדדי" : "חד";
  };

  const pick = (a: string, b: string) => {
    setSel([a, b]);
    setTriIdx(null);
  };

  return (
    <section className="space-y-8">
      <BackButton />
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">מצב אידיאלי של התשתיות</h1>
        <p className="text-sm text-[var(--gray-4)]">
          <span className="insight">שאלות לבדיקה, לא כללי אצבע מאומתים.</span> מקור: docs/02 (זרע מחקר). כל שילוב מוצג כמו שהוצהר במסמך.
        </p>
        <div className="flex flex-wrap gap-3 text-xs" aria-label="מקרא צבעים">
          {(Object.keys(CATEGORY_LABEL) as (keyof typeof CATEGORY_LABEL)[]).map((c) => (
            <span key={c} className="flex items-center gap-1">
              <span className="inline-block h-2 w-4" style={{ background: CATEGORY_COLOR[c] }} aria-hidden="true" />
              {CATEGORY_LABEL[c]}
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="font-medium">1. גרף הממשקים</h2>
            <p className="text-xs text-[var(--gray-4)]">קו מלא = הדדי. קו מקווקו = חד-צדדי. לחיצה על תחום מציגה את הקשרים שלו.</p>
            <svg viewBox="0 0 500 500" className="w-full max-w-[520px] rise" role="img" aria-label="גרף ממשקים בין תשתיות">
              {edges.map((e) => {
                const A = pos[e.a];
                const B = pos[e.b];
                const on = isHighlighted(e);
                return (
                  <line
                    key={`${e.a}-${e.b}`}
                    x1={A.x}
                    y1={A.y}
                    x2={B.x}
                    y2={B.y}
                    stroke={on ? "var(--color-burgundy)" : "var(--gray-3)"}
                    strokeWidth={on ? 3 : e.declaredBy === "שניהם" ? 1.6 : 1}
                    strokeDasharray={e.declaredBy === "שניהם" ? undefined : "4 4"}
                    opacity={focus && focus !== e.a && focus !== e.b && !on ? 0.15 : 1}
                  />
                );
              })}
              {ids.map((id) => {
                const p = pos[id];
                const cat = DOMAIN_CATEGORY[id];
                const dim = focus && focus !== id && !edges.some((e) => (e.a === focus && e.b === id) || (e.b === focus && e.a === id));
                return (
                  <g key={id} transform={`translate(${p.x},${p.y})`} opacity={dim ? 0.25 : 1}>
                    <circle r={18} fill={CATEGORY_COLOR[cat]} />
                    <text textAnchor="middle" y={4} fontSize={9} fill="#ffffff" pointerEvents="none">{domainName(id).slice(0, 3)}</text>
                    <text textAnchor="middle" y={36} fontSize={11} fill="var(--gray-5)">{domainName(id)}</text>
                    <circle
                      r={24}
                      fill="transparent"
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`תחום ${domainName(id)}`}
                      onClick={() => setFocus(focus === id ? null : id)}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") setFocus(focus === id ? null : id);
                      }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-3">
            <h2 className="font-medium">2. טבלת ממשקים</h2>
            <div className="overflow-x-auto">
              <table className="text-xs border-collapse">
                <thead>
                  <tr>
                    <th className="p-1 text-right">תחום</th>
                    {DOMAINS.map((d) => (
                      <th key={d.id} className="p-1 align-bottom" title={d.name}>
                        <span style={{ writingMode: "vertical-rl" }}>{d.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DOMAINS.map((row) => (
                    <tr key={row.id} className="border-t border-[var(--gray-2)]">
                      <td className="p-1 font-medium">{row.name}</td>
                      {DOMAINS.map((col) => {
                        const m = cellMark(row.id, col.id);
                        return (
                          <td key={col.id} className="p-1 text-center">
                            {m ? (
                              <button
                                className={`min-w-6 px-1 font-bold underline-offset-2 hover:underline ${sel && [row.id, col.id].sort().join("|") === [...sel].sort().join("|") ? "bg-[var(--color-insight)]" : ""}`}
                                style={{ color: m === "הדדי" ? "var(--color-burgundy)" : "var(--gray-4)" }}
                                aria-label={`${row.name} ו${col.name}: ${m}`}
                                onClick={() => pick(row.id, col.id)}
                              >
                                {m === "הדדי" ? "ד" : "ח"}
                              </button>
                            ) : (
                              <span className="text-[var(--gray-3)]" aria-hidden="true">·</span>
                            )}
                            {row.id !== col.id && ideaCount(row.id, col.id) > 0 && (
                              <span className="ml-0.5 text-[10px] font-bold" style={{ color: CATEGORY_COLOR[DOMAIN_CATEGORY[row.id]] }} title="רעיונות לשילוב זה">
                                {ideaCount(row.id, col.id)}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[var(--gray-4)]">ד = הדדי (שני התחומים מצהירים). ח = חד-צדדי. לחיצה על תא פותחת את הפרטים.</p>
          </div>

          <div className="space-y-3">
            <h2 className="font-medium">3. שלשות ({tris.length})</h2>
            <p className="text-xs text-[var(--gray-4)]">שלושה תחומים שכולם מחוברים זה לזה. השערה לבדיקה.</p>
            <ul className="space-y-2 text-sm">
              {tris.slice(0, 12).map((t, i) => (
                <li key={t.join("-")}>
                  <button
                    className={`w-full border-r-2 pr-3 text-right ${triIdx === i ? "border-[var(--color-burgundy)] bg-[var(--gray-1)]" : "border-[var(--gray-3)]"}`}
                    aria-pressed={triIdx === i}
                    onClick={() => {
                      setTriIdx(i);
                      setSel(null);
                    }}
                  >
                    {t.map(domainName).join(" · ")}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start" aria-live="polite" aria-label="פרטים">
          {activeTri ? (
            <div className="rise space-y-3 border border-[var(--gray-2)] p-4 text-sm">
              <h2 className="font-medium">שלשה</h2>
              <p>
                <span className="insight">{narrate(activeTri, edges)}</span>
              </p>
              {activeTri.map((id) => (
                <QA key={id} question={domainName(id)} answer={DOMAINS.find((d) => d.id === id)!.checks.join(", ")} />
              ))}
            </div>
          ) : sel ? (
            <div className="rise space-y-3 border border-[var(--gray-2)] p-4 text-sm">
              <h2 className="font-medium">{domainName(sel[0])} ו{domainName(sel[1])}</h2>
              {selEdge ? (
                <>
                  <p>
                    <span className="insight">{selEdge.declaredBy === "שניהם" ? "ממשק הדדי: שני התחומים מצהירים עליו." : "ממשק חד-צדדי: רק אחד מהתחומים מצהיר עליו."}</span>
                  </p>
                  <p className="text-[var(--gray-4)]">{narrate([sel[0], sel[1]], edges)}</p>
                  {sel.map((id) => (
                    <QA key={id} question={`שאלות לבדיקה: ${domainName(id)}`} answer={DOMAINS.find((d) => d.id === id)!.checks.join(", ")} />
                  ))}
                  <Button variant="secondary" onClick={() => setSel(null)}>סגור</Button>
                </>
              ) : (
                <p>אין ממשק מוצהר בין שני התחומים.</p>
              )}
            </div>
          ) : (
            <div className="border border-[var(--gray-2)] p-4 text-sm text-[var(--gray-4)]">
              בחרו שילוב בטבלה או שלשה ברשימה, והפרטים יופיעו כאן.
            </div>
          )}

          <div className="border border-[var(--gray-2)] p-4 text-xs text-[var(--gray-4)]">
            מודל תלת-ממדי של נאות ספיר משתמש באותה מסגרת ובאותם קואורדינטות.{" "}
            <a href="#/model1887" className="underline">פתח את המודל</a>
          </div>
        </aside>
      </div>

      <div className="space-y-3">
        <h2 className="font-medium">4. שאלות לבדיקה לכל תשתית</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {DOMAINS.map((d) => (
            <div key={d.id} className="border border-[var(--gray-2)] p-3 text-sm space-y-2">
              <div className="font-medium" style={{ borderRight: `4px solid ${CATEGORY_COLOR[DOMAIN_CATEGORY[d.id]]}`, paddingRight: 8 }}>{d.name}</div>
              <QA question="שאלות לבדיקה" answer={d.checks.join(", ")} />
              <QA question="ממשקים שהוצהרו" answer={d.declares.join(", ")} />
              <p className="text-xs text-[var(--gray-4)]">כללי אצבע: לא נכתבו. דורש מומחה.</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
