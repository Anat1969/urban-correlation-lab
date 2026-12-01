import { useMemo, useState } from "react";
import { BackButton } from "../components/Shell";
import { Button, QA } from "../components/ui";
import { DOMAINS, buildEdges, domainName, narrate, triangles, type Edge } from "../data/infra";
import { CATEGORY_COLOR, CATEGORY_LABEL, DOMAIN_CATEGORY, circleLayout } from "../data/infra-visual";
import { IDEAS, type Idea } from "../data/ideas";

type Tab = "graph" | "table" | "triangles" | "questions";
const TABS: { id: Tab; label: string }[] = [
  { id: "graph", label: "גרף" },
  { id: "table", label: "טבלה" },
  { id: "triangles", label: "שלשות" },
  { id: "questions", label: "שאלות לבדיקה" },
];

// מצב אידיאלי של התשתיות. הפרטים מופיעים ליד הטבלה או הגרף, לא מתחתם.
export function IdealInfra() {
  const edges = useMemo(() => buildEdges(), []);
  const tris = useMemo(() => triangles(edges), [edges]);
  const ids = DOMAINS.map((d) => d.id);
  const pos = useMemo(() => circleLayout(ids, 190, 250, 250), [ids]);
  const [tab, setTab] = useState<Tab>("graph");
  const [sel, setSel] = useState<[string, string] | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [triIdx, setTriIdx] = useState<number | null>(null);
  const [ideaIdx, setIdeaIdx] = useState(0);

  const findEdge = (a: string, b: string): Edge | undefined =>
    edges.find((e) => [e.a, e.b].sort().join("|") === [a, b].sort().join("|"));
  const selEdge = sel ? findEdge(sel[0], sel[1]) : undefined;
  const activeTri = triIdx !== null ? tris[triIdx] : null;
  const ideaCount = (a: string, b: string) =>
    IDEAS.filter((i) => [i.layers[0], i.layers[1]].sort().join("|") === [a, b].sort().join("|")).length;

  const cellMark = (a: string, b: string) => {
    if (a === b) return "";
    const e = findEdge(a, b);
    if (!e) return "";
    return e.declaredBy === "שניהם" ? "הדדי" : "חד";
  };
  const isEdgeOn = (e: Edge) =>
    (activeTri && activeTri.includes(e.a) && activeTri.includes(e.b)) ||
    (sel !== null && [e.a, e.b].sort().join("|") === [...sel].sort().join("|"));

  const ctxLayers: string[] = activeTri ? [...activeTri] : sel ? [sel[0], sel[1]] : focus ? [focus] : [];
  // הנחיות לפי ההקשר: תשתית אחת, שילוב, או שלשה (כל זוג בתוכה)
  const ctxIdeas: Idea[] = IDEAS.filter((i) =>
    ctxLayers.length === 1 ? i.layers.includes(ctxLayers[0]) : i.layers.every((l) => ctxLayers.includes(l)),
  );
  const shownIdea: Idea | undefined = ctxIdeas[Math.min(ideaIdx, Math.max(ctxIdeas.length - 1, 0))];
  const focusNeighbors = focus
    ? edges
        .filter((e) => e.a === focus || e.b === focus)
        .map((e) => ({ other: e.a === focus ? e.b : e.a, declaredBy: e.declaredBy }))
    : [];

  const panel = (
    <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start" aria-live="polite" aria-label="פרטים">
      {ctxLayers.length > 0 && (
        <a
          href={`#/?layers=${ctxLayers.slice(0, 2).join(",")}`}
          className="block bg-[var(--color-burgundy)] px-4 py-3 text-center text-sm font-medium text-white shadow-sm"
        >
          הצג במודל האופטימלי: {ctxLayers.slice(0, 2).map(domainName).join(" ו")}
        </a>
      )}
      {focus && !activeTri && !sel ? (
        <div className="rise space-y-3 border border-[var(--gray-2)] p-4 text-sm" style={{ borderRight: `4px solid ${CATEGORY_COLOR[DOMAIN_CATEGORY[focus]]}` }}>
          <h2 className="font-medium">{domainName(focus)}</h2>
          <QA question="שאלות לבדיקה" answer={DOMAINS.find((d) => d.id === focus)!.checks.join(", ")} />
          <div className="space-y-1">
            <p className="font-medium">מחוברת ל-{focusNeighbors.length} תשתיות</p>
            <ul className="space-y-1">
              {focusNeighbors.map((n) => (
                <li key={n.other}>
                  <button className="underline" onClick={() => { setSel([focus, n.other]); setFocus(null); }}>
                    {domainName(n.other)}
                  </button>{" "}
                  <span className="text-xs text-[var(--gray-4)]">({n.declaredBy === "שניהם" ? "הדדי" : "חד-צדדי"})</span>
                </li>
              ))}
            </ul>
          </div>
          <IdeaTabs ideas={ctxIdeas} index={ideaIdx} onPick={setIdeaIdx} shown={shownIdea} />
        </div>
      ) : activeTri ? (
        <div className="rise space-y-3 border border-[var(--gray-2)] p-4 text-sm">
          <h2 className="font-medium">שלשה</h2>
          <p><span className="insight">{narrate(activeTri, edges)}</span></p>
          <IdeaTabs ideas={ctxIdeas} index={ideaIdx} onPick={setIdeaIdx} shown={shownIdea} />
          {activeTri.map((id) => (
            <QA key={id} question={domainName(id)} answer={DOMAINS.find((d) => d.id === id)!.checks.join(", ")} />
          ))}
        </div>
      ) : sel ? (
        <div className="rise space-y-3 border border-[var(--gray-2)] p-4 text-sm">
          <h2 className="font-medium">{domainName(sel[0])} ו{domainName(sel[1])}</h2>
          {selEdge ? (
            <>
              <p><span className="insight">{selEdge.declaredBy === "שניהם" ? "ממשק הדדי: שני התחומים מצהירים עליו." : "ממשק חד-צדדי: רק אחד מהתחומים מצהיר עליו."}</span></p>
              <p className="text-[var(--gray-4)]">{narrate([sel[0], sel[1]], edges)}</p>
              <IdeaTabs ideas={ctxIdeas} index={ideaIdx} onPick={setIdeaIdx} shown={shownIdea} />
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
          לחצו על תשתית בגרף כדי לראות את הרעיונות שלה, או על תא בטבלה לשילוב אחד.
        </div>
      )}
    </aside>
  );

  return (
    <section className="space-y-6">
      <BackButton />
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">מצב אידיאלי של התשתיות</h1>
        <p className="text-sm text-[var(--gray-4)]">
          <span className="insight">כל שילוב מוצג כפי שהוצהר במסמך. לא כללי אצבע מאומתים.</span> מקור: docs/02 (זרע מחקר).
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

      <div role="tablist" aria-label="תצוגות" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button key={t.id} role="tab" variant={tab === t.id ? "primary" : "secondary"} aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </Button>
        ))}
      </div>

      {tab === "graph" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <svg viewBox="0 0 500 500" className="w-full max-w-[520px] rise" role="img" aria-label="גרף ממשקים בין תשתיות">
            {edges.map((e) => {
              const A = pos[e.a];
              const B = pos[e.b];
              const on = isEdgeOn(e);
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
                  className="cursor-pointer"
                  onClick={() => { setSel([e.a, e.b]); setTriIdx(null); }}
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
                      onClick={() => { setFocus(focus === id ? null : id); setSel(null); setTriIdx(null); }}
                    onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { setFocus(focus === id ? null : id); setSel(null); setTriIdx(null); } }}
                  />
                </g>
              );
            })}
          </svg>
          {panel}
        </div>
      )}

      {tab === "table" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="overflow-x-auto">
            <table className="text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-1 text-right">תחום</th>
                  {DOMAINS.map((d) => (
                    <th key={d.id} className="p-1 align-bottom" title={d.name}>
                      <span className="inline-block whitespace-nowrap" style={{ writingMode: "sideways-lr" }}>{d.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DOMAINS.map((row) => (
                  <tr key={row.id} className="border-t border-[var(--gray-2)]">
                    <td className="p-1 font-medium" style={{ borderRight: `4px solid ${CATEGORY_COLOR[DOMAIN_CATEGORY[row.id]]}` }}>{row.name}</td>
                    {DOMAINS.map((col) => {
                      const m = cellMark(row.id, col.id);
                      const n = ideaCount(row.id, col.id);
                      const isSel = sel && [row.id, col.id].sort().join("|") === [...sel].sort().join("|");
                      return (
                        <td key={col.id} className="p-1 text-center">
                          {m ? (
                            <button
                              className={`inline-flex min-w-8 items-center justify-center gap-0.5 px-1 py-1 ${isSel ? "bg-[var(--color-insight)]" : "hover:bg-[var(--gray-1)]"}`}
                              aria-label={`${row.name} ו${col.name}: ${m === "הדדי" ? "ממשק הדדי" : "ממשק חד-צדדי"}, ${n} הנחיות`}
                              title={`${row.name} ו${col.name}: ${m === "הדדי" ? "שני התחומים מצהירים" : "רק אחד מצהיר"}`}
                              onClick={() => { setSel([row.id, col.id]); setTriIdx(null); }}
                            >
                              <span
                                className="inline-block h-3 w-3"
                                style={m === "הדדי" ? { background: "var(--color-burgundy)" } : { border: "1.5px solid var(--color-burgundy)" }}
                                aria-hidden="true"
                              />
                              {n > 0 && <span className="text-[10px] font-medium">{n}</span>}
                            </button>
                          ) : (
                            <span className="text-[var(--gray-3)]" aria-hidden="true">·</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--gray-4)]">
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 bg-[var(--color-burgundy)]" aria-hidden="true" />ממשק הדדי: שני התחומים מצהירים</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 border-[1.5px] border-[var(--color-burgundy)]" aria-hidden="true" />חד-צדדי: רק אחד מצהיר</span>
              <span>מספר: הנחיות לשילוב. לחיצה על תא פותחת את הפרטים.</span>
            </p>
          </div>
          {panel}
        </div>
      )}

      {tab === "triangles" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            <p className="text-sm">שלשה {triIdx === null ? 1 : triIdx + 1} מתוך {tris.length}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={triIdx === null || triIdx === 0} onClick={() => { setTriIdx((i) => (i ?? 1) - 1); setIdeaIdx(0); setSel(null); }}>הקודמת</Button>
              <Button variant="secondary" disabled={tris.length === 0 || (triIdx !== null && triIdx >= tris.length - 1)} onClick={() => { setTriIdx((i) => (i === null ? 0 : i + 1)); setIdeaIdx(0); setSel(null); }}>הבאה</Button>
            </div>
            {activeTri && <p className="border-r-2 border-[var(--color-burgundy)] pr-3 text-sm">{activeTri.map(domainName).join(" · ")}</p>}
            {triIdx === null && <p className="text-sm text-[var(--gray-4)]">לחצו "הבאה" כדי להתחיל.</p>}
          </div>
          {panel}
        </div>
      )}

      {tab === "questions" && (
        <div className="grid gap-3 md:grid-cols-2">
          {DOMAINS.map((d) => (
            <div key={d.id} className="border border-[var(--gray-2)] p-3 text-sm space-y-2" style={{ borderRight: `4px solid ${CATEGORY_COLOR[DOMAIN_CATEGORY[d.id]]}` }}>
              <div className="font-medium">{d.name}</div>
              <QA question="שאלות לבדיקה" answer={d.checks.join(", ")} />
              <QA question="ממשקים שהוצהרו" answer={d.declares.join(", ")} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function IdeaTabs({ ideas, index, onPick, shown }: { ideas: Idea[]; index: number; onPick: (i: number) => void; shown: Idea | undefined }) {
  if (ideas.length === 0) return <p className="text-sm text-[var(--gray-4)]">אין עדיין הנחיה מנוסחת לשילוב הזה.</p>;
  return (
    <div className="space-y-2">
      <p className="font-medium">הנחיות תכנון ועיצוב ({ideas.length})</p>
      <div role="tablist" className="flex flex-wrap gap-1">
        {ideas.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === index}
            className={`px-2 py-1 text-xs ${i === index ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "border border-[var(--gray-3)]"}`}
            onClick={() => onPick(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {shown && (
        <div className="space-y-1 border-t border-[var(--gray-2)] pt-2">
          <p><span className="insight">{shown.directive}</span></p>
          <p className="text-xs text-[var(--gray-4)]">{shown.rationale}</p>
          <p className="text-xs"><span className="insight">לאימות:</span> {shown.verify}</p>
          {shown.kind === "text" && shown.note && <p className="text-xs text-[var(--gray-4)]">{shown.note}</p>}
        </div>
      )}
    </div>
  );
}
