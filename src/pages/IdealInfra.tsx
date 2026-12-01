import { useMemo, useState, type ReactNode } from "react";
import { BackButton } from "../components/Shell";
import { LayerIcon } from "../components/LayerIcon";
import { Help } from "../components/Help";
import { Caption, Intro } from "../components/Explain";
import { DOMAINS, buildEdges, domainName, triangles, type Edge } from "../data/infra";
import { circleLayout } from "../data/infra-visual";
import { LAYER_COLOR } from "../data/layer-visual";
import { IDEAS, type Idea } from "../data/ideas";
import { LAYER_QUESTIONS } from "../data/layer-questions";
import { OptimalScene } from "../scene/OptimalScene";
import { PRINCIPLES, principleById, type Principle } from "../data/principles";
import { DOC_LINKS, linksFor, pairQuestion, type DocLink } from "../data/doc-links";
import { OPTIMAL_OBJECTS, ROLE } from "../data/optimal-model";
import { KeyFigures, Rich, Slot, SLOT, SourceList } from "../components/Slots";
import type { Term } from "../data/glossary";

type Tab = "graph" | "table" | "principles" | "triangles" | "questions";
const TABS: { id: Tab; label: string; term: Term; caption: string }[] = [
  { id: "graph", label: "גרף", term: "graph", caption: "כל השכבות על מעגל אחד, והקווים ביניהן" },
  { id: "table", label: "טבלה", term: "table", caption: "כל שילוב בתא משלו, והאלכסון לכל שכבה לבד" },
  { id: "principles", label: "עקרונות מנחים", term: "principle", caption: "ארבע מסגרות רוחביות, ואילו שכבות כל אחת מחייבת לתאם" },
  { id: "triangles", label: "שלשות", term: "triangle", caption: "שלוש שכבות שתלויות זו בזו, על כל המסך" },
  { id: "questions", label: "שאלות לבדיקה", term: "questions", caption: "לכל שכבה: מה לשאול ומה התשובה המוצעת" },
];

const key2 = (a: string, b: string) => [a, b].sort().join("|");
const ideasFor = (a: string, b?: string): Idea[] =>
  IDEAS.filter((i) => (b ? key2(i.layers[0], i.layers[1]) === key2(a, b) : i.layers.includes(a)));
const kindLabel = (e?: Edge) => (!e ? "אין ממשק מוצהר" : e.declaredBy === "שניהם" ? "ממשק הדדי" : "ממשק חד-צדדי");

// הקשרים בין התשתיות: מי תלוי במי, ומה ההנחיה לכל שילוב.
export function IdealInfra() {
  const edges = useMemo(() => buildEdges(), []);
  const tris = useMemo(() => triangles(edges), [edges]);
  const ids = DOMAINS.map((d) => d.id);
  const pos = useMemo(() => circleLayout(ids, 200, 260, 250), [ids]);
  const [tab, setTab] = useState<Tab>("graph");
  const [focus, setFocus] = useState<string | null>(null);
  const [sel, setSel] = useState<[string, string] | null>(null);
  const [triIdx, setTriIdx] = useState(0);
  const [triPair, setTriPair] = useState<[string, string] | null>(null);
  const [principle, setPrinciple] = useState<string | null>(null);
  const [showLinks, setShowLinks] = useState(true);
  const pr = principle ? principleById(principle) : undefined;
  const prMembers = new Set(pr ? pr.members.map((m) => m.layer) : []);
  const pickPrinciple = (id: string) => {
    setPrinciple(principle === id ? null : id);
    setFocus(null);
    setSel(null);
  };

  const findEdge = (a: string, b: string) => edges.find((e) => key2(e.a, e.b) === key2(a, b));
  const pickLayer = (id: string) => {
    setFocus(focus === id && !sel ? null : id);
    setSel(null);
  };
  const pickPair = (a: string, b: string) => {
    setSel([a, b]);
    setFocus(null);
  };
  const clear = () => {
    setFocus(null);
    setSel(null);
  };
  const ctx: string[] = sel ? [...sel] : focus ? [focus] : [];
  const tri = tris[triIdx];

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">הקשרים בין התשתיות</h1>
          <BackButton />
        </div>
        <p className="text-sm">
          <span className="insight">כל תשתית תלויה באחרות, וחלק מהתלויות מוצהרות רק מצד אחד.</span> מקור: docs/02, זרע מחקר ולא תקן.
        </p>
      </header>
      <Intro
        see={<><strong>16 שכבות</strong> והממשקים ביניהן, כפי שכל תחום הצהיר. ממשק הדדי <Help term="mutual" /> וחד-צדדי <Help term="oneSided" /></>}
        doIt={<>בחרו תצוגה, ואז <strong>שכבה</strong> או <strong>שילוב</strong>. ההנחיות יופיעו ליד המודל האופטימלי, שבו השכבות מודגשות.</>}
        learn={<>איפה צריך <strong>תיאום</strong> בין תחומים, ואיפה רק צד אחד יודע שהוא משפיע.</>}
      />

      <div className="space-y-1">
        <Caption>בחרו תצוגה:</Caption>
        <div role="tablist" aria-label="תצוגות" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <span key={t.id} className="flex items-center gap-1">
              <button
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                title={t.caption}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 text-sm font-medium shadow-sm ${tab === t.id ? "bg-[var(--color-burgundy)] text-white" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
              >
                {t.label}
              </button>
              <Help term={t.term}>{t.caption}.</Help>
            </span>
          ))}
        </div>
      </div>

      {tab === "graph" && (
        <div className="grid gap-6 lg:grid-cols-[1.618fr_1fr]">
          <div className="space-y-1">
            <PrincipleBar active={principle} onPick={pickPrinciple} />
            <label className="flex w-fit cursor-pointer items-center gap-2 text-xs text-[var(--gray-5)]">
              <input type="checkbox" checked={showLinks} onChange={(ev) => setShowLinks(ev.target.checked)} className="accent-[var(--color-ink)]" />
              <span><strong>{DOC_LINKS.length}</strong> כיווני השפעה מהמסמך. חץ רציף: הכיוון הראשי. מקווקו: השפעה שחוזרת.</span>
            </label>
            <Caption>לחיצה על עיגול מציגה את השכבה ואת ההנחיות שלה. לחיצה על קו מציגה את השילוב בין שתי שכבות.</Caption>
            <svg viewBox="0 0 520 500" className="mx-auto w-full max-w-[600px]" role="img" aria-label="גרף ממשקים בין תשתיות">
              {pr && (
                // מסגרת העיקרון: מצולע שעובר דרך השכבות שהוא מחייב, לפי סדרן על המעגל
                <polygon
                  aria-label={`מסגרת: ${pr.name}`}
                  points={ids.filter((id) => prMembers.has(id)).map((id) => `${pos[id].x},${pos[id].y}`).join(" ")}
                  fill="var(--color-burgundy)"
                  fillOpacity={0.07}
                  stroke="var(--color-burgundy)"
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                />
              )}
              {edges.map((e) => {
                const A = pos[e.a];
                const B = pos[e.b];
                const on = (sel && key2(e.a, e.b) === key2(sel[0], sel[1])) || (focus && (e.a === focus || e.b === focus));
                return (
                  <line
                    key={`${e.a}-${e.b}`}
                    x1={A.x}
                    y1={A.y}
                    x2={B.x}
                    y2={B.y}
                    stroke={on ? "var(--color-burgundy)" : "var(--gray-3)"}
                    strokeWidth={on ? 3 : e.declaredBy === "שניהם" ? 1.8 : 1}
                    strokeDasharray={e.declaredBy === "שניהם" ? undefined : "4 4"}
                    opacity={(focus || sel) && !on ? 0.15 : 1}
                    className="cursor-pointer"
                    onClick={() => pickPair(e.a, e.b)}
                  >
                    <title>{`${domainName(e.a)} ו${domainName(e.b)}: ${kindLabel(e)}`}</title>
                  </line>
                );
              })}
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0L10 5L0 10z" fill="var(--color-ink)" />
                </marker>
              </defs>
              {showLinks &&
                DOC_LINKS.map((l) => {
                  const A = pos[l.from];
                  const B = pos[l.to];
                  const dx = B.x - A.x;
                  const dy = B.y - A.y;
                  const len = Math.hypot(dx, dy);
                  const ux = dx / len;
                  const uy = dy / len;
                  // שני החצים של אותו זוג נפרדים לשני צדי הקו, כי הכיוון ההפוך מהפך את הנורמל
                  const cx = (A.x + B.x) / 2 - uy * 34;
                  const cy = (A.y + B.y) / 2 + ux * 34;
                  const sx = A.x + ux * 26 - uy * 6;
                  const sy = A.y + uy * 26 + ux * 6;
                  const ex = B.x - ux * 28 - uy * 6;
                  const ey = B.y - uy * 28 + ux * 6;
                  const on = ctx.length === 0 || ctx.includes(l.from) || ctx.includes(l.to);
                  return (
                    <path
                      key={l.from + l.to}
                      d={`M${sx},${sy} Q${cx},${cy} ${ex},${ey}`}
                      fill="none"
                      stroke="var(--color-ink)"
                      strokeWidth={l.kind === "ראשי" ? 2.2 : 1.6}
                      strokeDasharray={l.kind === "ראשי" ? undefined : "5 4"}
                      markerEnd="url(#arrow)"
                      opacity={on ? 0.9 : 0.15}
                      aria-label={`${domainName(l.from)} אל ${domainName(l.to)}: ${l.label}`}
                    >
                      <title>{`${domainName(l.from)} → ${domainName(l.to)} (${l.kind}): ${l.label}`}</title>
                    </path>
                  );
                })}
              {ids.map((id) => {
                const p = pos[id];
                const on = ctx.includes(id);
                const near = focus ? !!findEdge(focus, id) : sel ? sel.includes(id) : true;
                return (
                  <g
                    key={id}
                    transform={`translate(${p.x},${p.y})`}
                    opacity={(focus || sel) && !on && !near ? 0.25 : pr && !prMembers.has(id) && !on ? 0.25 : 1}
                    className="cursor-pointer outline-none"
                    role="button"
                    tabIndex={0}
                    aria-label={`תחום ${domainName(id)}`}
                    onClick={() => pickLayer(id)}
                    onKeyDown={(ev) => (ev.key === "Enter" || ev.key === " ") && pickLayer(id)}
                  >
                    {pr && prMembers.has(id) && <circle r={26} fill="none" stroke="var(--color-burgundy)" strokeWidth={pr.lead === id ? 3 : 1.5} />}
                    {pr && pr.lead === id && <circle r={30} fill="none" stroke="var(--color-burgundy)" strokeWidth={1} />}
                    <circle r={20} fill={on ? LAYER_COLOR[id] : "#ffffff"} stroke={LAYER_COLOR[id]} strokeWidth={2.5} />
                    <g transform="translate(-11,-11)">
                      <LayerIcon id={id} size={22} onDark={on} />
                    </g>
                    <text textAnchor="middle" y={37} fontSize={12} fontWeight={on ? 700 : 500} fill="var(--gray-5)" stroke="#ffffff" strokeWidth={4} paintOrder="stroke">{domainName(id)}</text>
                  </g>
                );
              })}
            </svg>
            <EdgeLegend />
          </div>
          {pr && ctx.length === 0 ? (
            <PrincipleCard p={pr} onClose={() => setPrinciple(null)} />
          ) : (
            <Panel ctx={ctx} findEdge={findEdge} onPickLayer={pickLayer} onPickPair={pickPair} onClear={clear} />
          )}
        </div>
      )}

      {tab === "principles" && (
        <div className="grid gap-6 lg:grid-cols-[1.618fr_1fr]">
          <div className="space-y-2 overflow-x-auto">
            <Caption>כל שורה היא עיקרון, וכל עמודה שכבה. ריבוע מלא: המקור מחייב את השכבה. ריבוע ריק: פרשנות. לחיצה על שורה פותחת את העיקרון.</Caption>
            <table className="border-collapse text-xs">
              <thead>
                <tr>
                  <th className="p-1" />
                  {DOMAINS.map((d) => (
                    <th key={d.id} className="p-0.5 align-bottom" title={d.name}>
                      <span className="flex flex-col items-center gap-1">
                        <span className="whitespace-nowrap font-medium" style={{ writingMode: "sideways-lr" }}>{d.name}</span>
                        <LayerIcon id={d.id} size={16} />
                      </span>
                    </th>
                  ))}
                  <th className="p-1 text-right font-medium">שכבות</th>
                </tr>
              </thead>
              <tbody>
                {PRINCIPLES.map((p) => {
                  const on = principle === p.id;
                  return (
                    <tr key={p.id} className={`cursor-pointer border-t border-[var(--gray-2)] ${on ? "bg-[var(--color-insight)]" : "hover:bg-[var(--gray-1)]"}`} onClick={() => pickPrinciple(p.id)}>
                      <th scope="row" className="p-1.5 text-right">
                        <button type="button" aria-pressed={on} onClick={(e) => { e.stopPropagation(); pickPrinciple(p.id); }} className="text-right">
                          <span className="block text-sm font-bold">{p.name}</span>
                          <span className="block text-[11px] font-normal text-[var(--gray-4)]">{p.short}</span>
                        </button>
                      </th>
                      {DOMAINS.map((d) => {
                        const m = p.members.find((x) => x.layer === d.id);
                        return (
                          <td key={d.id} className="p-0.5 text-center" title={m ? `${d.name}: ${m.role}` : undefined}>
                            {m ? (
                              <span
                                className="inline-block h-3.5 w-3.5"
                                style={m.basis === "מקור" ? { background: p.lead === d.id ? "var(--color-ink)" : "var(--color-burgundy)" } : { border: "1.5px solid var(--color-burgundy)" }}
                                aria-label={`${d.name}: ${m.basis}`}
                              />
                            ) : (
                              <span className="text-[var(--gray-3)]" aria-hidden="true">·</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="p-1 text-center text-sm font-bold">{p.members.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--gray-5)]">
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 bg-[var(--color-burgundy)]" />המקור מחייב</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 border-[1.5px] border-[var(--color-burgundy)]" />פרשנות <Help term="interpretation" /></span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 bg-[var(--color-ink)]" />שכבה מובילה</span>
            </div>
          </div>
          {pr ? (
            <PrincipleCard p={pr} onClose={() => setPrinciple(null)} />
          ) : (
            <aside className="space-y-2 bg-[var(--gray-1)] p-4 text-sm lg:sticky lg:top-4 lg:self-start">
              <p className="font-medium">בחרו עיקרון.</p>
              <p className="text-[var(--gray-4)]">עיקרון מנחה הוא מסגרת מעל השכבות: הוא לא מוסיף שכבה, אלא מחייב כמה שכבות לתכנן יחד.</p>
              <p className="text-[var(--gray-4)]">שאלה טובה להתחלה: <strong>אילו שכבות מחייבת הנגישות?</strong></p>
            </aside>
          )}
        </div>
      )}

      {tab === "table" && (
        <div className="grid gap-6 lg:grid-cols-[1.618fr_1fr]">
          <div className="space-y-1 overflow-x-auto">
            <Caption>לחיצה על תא מציגה את השילוב. התא הצבעוני באלכסון (השכבה מול עצמה) פותח את כל ההנחיות של השכבה.</Caption>
            <table className="border-collapse text-xs">
              <thead>
                <tr>
                  <th className="p-1" />
                  {DOMAINS.map((d) => (
                    <th key={d.id} className="p-0.5 align-bottom" title={d.name}>
                      <span className="flex flex-col items-center gap-1">
                        <span className="whitespace-nowrap font-medium" style={{ writingMode: "sideways-lr" }}>{d.name}</span>
                        <LayerIcon id={d.id} size={16} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DOMAINS.map((row) => (
                  <tr key={row.id} className="border-t border-[var(--gray-2)]">
                    <th scope="row" className="whitespace-nowrap p-1 text-right font-medium">
                      <span className="flex items-center gap-1.5">
                        <LayerIcon id={row.id} size={16} />
                        {row.name}
                      </span>
                    </th>
                    {DOMAINS.map((col) => {
                      if (row.id === col.id) {
                        const n = ideasFor(row.id).length;
                        const on = focus === row.id && !sel;
                        return (
                          <td key={col.id} className="p-0.5 text-center">
                            <button
                              type="button"
                              aria-label={`${row.name}: ההנחיות של השכבה (${n})`}
                              title={`${row.name}: כל ההנחיות של השכבה`}
                              onClick={() => pickLayer(row.id)}
                              className="inline-flex h-7 w-8 items-center justify-center font-bold text-white shadow-sm"
                              style={{ background: LAYER_COLOR[row.id], outline: on ? "2px solid var(--color-ink)" : undefined }}
                            >
                              {n}
                            </button>
                          </td>
                        );
                      }
                      const e = findEdge(row.id, col.id);
                      const n = ideasFor(row.id, col.id).length;
                      const on = sel && key2(row.id, col.id) === key2(sel[0], sel[1]);
                      return (
                        <td key={col.id} className="p-0.5 text-center">
                          {e ? (
                            <button
                              type="button"
                              className={`inline-flex h-7 w-8 items-center justify-center gap-0.5 ${on ? "bg-[var(--color-insight)]" : "hover:bg-[var(--gray-1)]"}`}
                              aria-label={`${row.name} ו${col.name}: ${kindLabel(e)}, ${n} הנחיות`}
                              title={`${row.name} ו${col.name}: ${kindLabel(e)}`}
                              onClick={() => pickPair(row.id, col.id)}
                            >
                              <span
                                className="inline-block h-3 w-3"
                                style={e.declaredBy === "שניהם" ? { background: "var(--color-burgundy)" } : { border: "1.5px solid var(--color-burgundy)" }}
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
            <EdgeLegend table />
          </div>
          <Panel ctx={ctx} findEdge={findEdge} onPickLayer={pickLayer} onPickPair={pickPair} onClear={clear} />
        </div>
      )}

      {tab === "triangles" && tri && (
        <TriangleView
          tri={tri}
          index={triIdx}
          total={tris.length}
          findEdge={findEdge}
          pair={triPair}
          onPair={setTriPair}
          onMove={(d) => {
            setTriIdx((i) => Math.min(Math.max(i + d, 0), tris.length - 1));
            setTriPair(null);
          }}
        />
      )}

      {tab === "questions" && (
        <div className="space-y-2">
          <Caption>לכל שכבה: השאלה שצריך לשאול כשבודקים תכנית, והתשובה המוצעת במודל האופטימלי. לחיצה על שם השכבה פותחת אותה במודל.</Caption>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {DOMAINS.map((d) => (
              <div key={d.id} className="space-y-2 bg-white p-3 text-sm shadow-[0_1px_6px_rgba(0,0,0,0.1)]" style={{ borderRight: `4px solid ${LAYER_COLOR[d.id]}` }}>
                <a href={`#/optimal?layers=${d.id}`} className="flex items-center gap-1.5 font-bold hover:underline">
                  <LayerIcon id={d.id} size={18} />
                  {d.name}
                </a>
                {(LAYER_QUESTIONS[d.id] ?? []).map((x) => (
                  <div key={x.q} className="space-y-0.5">
                    <p className="font-medium">{x.q}</p>
                    <p className="text-[var(--gray-5)]">
                      <span className="text-xs text-[var(--gray-4)]">תשובה מוצעת: </span>
                      {x.a}
                    </p>
                  </div>
                ))}
                <p className="text-xs text-[var(--gray-4)]">התחום מצהיר שהוא תלוי ב: {d.declares.join(", ")}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function EdgeLegend({ table = false }: { table?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--gray-5)]">
      <span className="flex items-center gap-1">
        {table ? (
          <span className="inline-block h-3 w-3 bg-[var(--color-burgundy)]" />
        ) : (
          <svg width="28" height="6" aria-hidden="true">
            <line x1="0" y1="3" x2="28" y2="3" stroke="var(--gray-4)" strokeWidth="2" />
          </svg>
        )}
        ממשק הדדי <Help term="mutual" />
      </span>
      <span className="flex items-center gap-1">
        {table ? (
          <span className="inline-block h-3 w-3 border-[1.5px] border-[var(--color-burgundy)]" />
        ) : (
          <svg width="28" height="6" aria-hidden="true">
            <line x1="0" y1="3" x2="28" y2="3" stroke="var(--gray-4)" strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>
        )}
        ממשק חד-צדדי <Help term="oneSided" />
      </span>
      {table && <span>המספר בתא: כמה הנחיות יש לשילוב.</span>}
    </div>
  );
}

const QAList = ({ layer }: { layer: string }) => (
  <div className="space-y-2">
    {(LAYER_QUESTIONS[layer] ?? []).map((x) => (
      <div key={x.q} className="space-y-0.5 border-r-2 pr-2" style={{ borderColor: LAYER_COLOR[layer] }}>
        <p className="font-bold">{x.q}</p>
        <p className="text-[var(--gray-5)]">
          <span className="text-xs text-[var(--gray-4)]">תשובה מוצעת: </span>
          <Rich text={x.a} />
        </p>
      </div>
    ))}
  </div>
);

// כיוון השפעה מהמסמך: חץ ראשי או הפוך, מי משפיע על מי, ולמה
function LinkRow({ l }: { l: DocLink }) {
  return (
    <li className="space-y-0.5">
      <p className="flex flex-wrap items-center gap-1 font-medium">
        <LayerIcon id={l.from} size={14} />
        {domainName(l.from)}
        <span className={`px-1 text-[11px] ${l.kind === "ראשי" ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "border border-dashed border-[var(--color-ink)]"}`}>{l.kind === "ראשי" ? "משפיעה על" : "משפיעה בחזרה על"}</span>
        <LayerIcon id={l.to} size={14} />
        {domainName(l.to)}
      </p>
      <p><strong>{l.label}.</strong> <span className="text-[var(--gray-5)]">{l.why}</span></p>
    </li>
  );
}

const sourcesOf = (ls: DocLink[]) => [...new Map(ls.flatMap((l) => l.sources).map((s) => [s.name, s])).values()];

// פאנל הפרטים, בסדר הקבוע של האפליקציה: כותרת, תובנה, נתונים, המחשה, שאלה לתכנית, הנחיות, קשרים, מקור.
function Panel({
  ctx,
  findEdge,
  onPickLayer,
  onPickPair,
  onClear,
}: {
  ctx: string[];
  findEdge: (a: string, b: string) => Edge | undefined;
  onPickLayer: (id: string) => void;
  onPickPair: (a: string, b: string) => void;
  onClear: () => void;
}) {
  const key = ctx.join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const active = useMemo(() => new Set(ctx), [key]);
  const none = useMemo(() => new Set<string>(), []);
  if (ctx.length === 0) {
    return (
      <aside className="space-y-2 bg-[var(--gray-1)] p-4 text-sm lg:sticky lg:top-4 lg:self-start">
        <p className="font-bold">בחרו שכבה, שילוב או עיקרון.</p>
        <p className="text-[var(--gray-5)]">הפאנל נבנה תמיד באותו סדר: תובנה, נתונים, המחשה, שאלה לתכנית, הנחיות, קשרים ומקור.</p>
        <p className="text-[var(--gray-5)]">
          שאלה טובה להתחלה: <strong>מה הכבאות צריכה מהדרכים?</strong> לחצו על הקו שבין שתיהן.
        </p>
      </aside>
    );
  }
  const [a, b] = ctx;
  const e = b ? findEdge(a, b) : undefined;
  const list = b ? ideasFor(a, b) : ideasFor(a);
  const neighbors = !b ? DOMAINS.map((d) => d.id).filter((id) => id !== a && findEdge(a, id)) : [];
  const links = b ? linksFor(a, b) : linksFor(a);
  const pq = b ? pairQuestion(a, b) : undefined;
  return (
    <aside className="space-y-3 bg-white p-4 text-sm shadow-[0_1px_8px_rgba(0,0,0,0.1)] lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto" aria-live="polite" style={{ borderRight: `4px solid ${LAYER_COLOR[a]}` }}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="flex flex-wrap items-center gap-1.5 text-lg font-bold">
          <LayerIcon id={a} size={22} />
          {domainName(a)}
          {b && (
            <>
              <span className="font-normal text-[var(--gray-4)]">ו</span>
              <LayerIcon id={b} size={22} />
              {domainName(b)}
            </>
          )}
        </h2>
        <button type="button" onClick={onClear} className="bg-[var(--gray-1)] px-2 py-1 text-xs shadow-sm hover:bg-[var(--gray-2)]">
          נקה בחירה
        </button>
      </div>
      <p className="flex flex-wrap items-center gap-1 text-base">
        {b ? (
          <>
            <span className="insight">{kindLabel(e)}.</span>
            {e && <Help term={e.declaredBy === "שניהם" ? "mutual" : "oneSided"} />}
            {e?.declaredBy === "אחד" && <strong>כדאי לוודא שהצד השני יודע על התלות.</strong>}
          </>
        ) : (
          <span className="insight">{ROLE[a]}</span>
        )}
      </p>
      <KeyFigures
        items={[
          { label: "הנחיות", value: list.length },
          b ? { label: "סוג הממשק", value: !e ? "אין" : e.declaredBy === "שניהם" ? "הדדי" : "חד-צדדי" } : { label: "ממשקים", value: neighbors.length },
          { label: "כיווני השפעה", value: links.length },
        ]}
      />
      <Slot title={SLOT.visual}>
        <div className="h-[200px] bg-white shadow-[inset_0_0_0_1px_var(--gray-2)]">
          <OptimalScene objects={OPTIMAL_OBJECTS} activeLayers={active} activeObjects={none} view="iso" onPick={() => undefined} labels={false} />
        </div>
        <a href={`#/optimal?layers=${ctx.join(",")}`} className="block bg-[var(--color-burgundy)] px-4 py-2 text-center text-sm font-medium text-white shadow-sm">
          הצג במודל האופטימלי, עם המדידה של כל הנחיה
        </a>
      </Slot>
      <Slot title={SLOT.question} extra={<Help term="questions" />}>
        {b ? pq ? <p className="font-bold">{pq}</p> : <p className="text-[var(--gray-4)]">אין עדיין שאלה מנוסחת לצירוף הזה.</p> : <QAList layer={a} />}
      </Slot>
      <Slot title={`${SLOT.guidelines} (${list.length})`} extra={<Help term="guideline" />}>
        {list.length === 0 && <p className="text-[var(--gray-4)]">אין עדיין הנחיה מנוסחת לשילוב הזה.</p>}
        {list.map((i) => (
          <IdeaCard key={i.id} idea={i} focus={b ? undefined : a} />
        ))}
      </Slot>
      <Slot title={SLOT.links}>
        {links.length > 0 && <ul className="space-y-2">{links.map((l) => <LinkRow key={l.from + l.to} l={l} />)}</ul>}
        {neighbors.length > 0 && (
          <>
            <p className="text-xs text-[var(--gray-5)]">מחוברת אל <strong>{neighbors.length}</strong> שכבות. לחיצה מציגה את השילוב:</p>
            <div className="flex flex-wrap gap-1">
              {neighbors.map((n) => (
                <button key={n} type="button" onClick={() => onPickPair(a, n)} className="flex items-center gap-1 bg-[var(--gray-1)] px-2 py-1 text-xs shadow-sm hover:bg-[var(--gray-2)]">
                  <LayerIcon id={n} size={14} />
                  {domainName(n)}
                </button>
              ))}
            </div>
          </>
        )}
        {b && (
          <div className="flex flex-wrap gap-1">
            {[a, b].map((n) => (
              <button key={n} type="button" onClick={() => onPickLayer(n)} className="flex items-center gap-1 bg-[var(--gray-1)] px-2 py-1 text-xs shadow-sm hover:bg-[var(--gray-2)]">
                <LayerIcon id={n} size={14} />
                {domainName(n)} לבד
              </button>
            ))}
          </div>
        )}
      </Slot>
      <Slot title={SLOT.source}>
        <p className="text-xs text-[var(--gray-5)]"><strong>ממשקים:</strong> הצהרות התחומים (docs/02), זרע מחקר ולא תקן. <strong>הנחיות:</strong> הצעות תכנון לאימות בשטח.</p>
        {links.length > 0 && <SourceList sources={sourcesOf(links)} />}
      </Slot>
    </aside>
  );
}

function IdeaCard({ idea, focus }: { idea: Idea; focus?: string }) {
  const other = focus ? (idea.layers[0] === focus ? idea.layers[1] : idea.layers[0]) : null;
  return (
    <details className="group bg-[var(--gray-1)] p-2">
      <summary className="cursor-pointer list-none space-y-0.5">
        {other && (
          <span className="flex items-center gap-1 text-xs text-[var(--gray-4)]">
            <LayerIcon id={other} size={13} />
            עם {domainName(other)}
          </span>
        )}
        <span className="block font-bold"><Rich text={idea.directive} /></span>
        <span className="block text-[11px] text-[var(--gray-4)] group-open:hidden">למה, ומה בודקים בשטח</span>
      </summary>
      <p className="pt-1 text-xs text-[var(--gray-5)]">למה: <Rich text={idea.rationale} /></p>
      <p className="text-xs">לאימות בשטח: <Rich text={idea.verify} /></p>
    </details>
  );
}

// שלשה על כל המסך: משולש השכבות, ההנחיות לכל צלע, והמודל עם שלוש השכבות מודגשות.
function TriangleView({
  tri,
  index,
  total,
  findEdge,
  pair,
  onPair,
  onMove,
}: {
  tri: [string, string, string];
  index: number;
  total: number;
  findEdge: (a: string, b: string) => Edge | undefined;
  pair: [string, string] | null;
  onPair: (p: [string, string] | null) => void;
  onMove: (d: number) => void;
}) {
  const P: Record<string, { x: number; y: number }> = {
    [tri[0]]: { x: 300, y: 70 },
    [tri[1]]: { x: 100, y: 390 },
    [tri[2]]: { x: 500, y: 390 },
  };
  const pairs: [string, string][] = [
    [tri[0], tri[1]],
    [tri[1], tri[2]],
    [tri[0], tri[2]],
  ];
  const key = (pair ?? tri).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const active = useMemo(() => new Set(pair ?? tri), [key]);
  const none = useMemo(() => new Set<string>(), []);
  const isOn = (p: [string, string]) => !!pair && key2(p[0], p[1]) === key2(pair[0], pair[1]);
  const all = pairs.flatMap((p) => ideasFor(p[0], p[1]));

  const node = (id: string): ReactNode => (
    <g key={id} transform={`translate(${P[id].x},${P[id].y})`}>
      <circle r={44} fill="#ffffff" stroke={LAYER_COLOR[id]} strokeWidth={4} />
      <g transform="translate(-20,-20)">
        <LayerIcon id={id} size={40} />
      </g>
      <text y={72} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--gray-5)" stroke="#ffffff" strokeWidth={6} paintOrder="stroke">
        {domainName(id)}
      </text>
    </g>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex items-center gap-1 text-sm font-medium">
          שלשה {index + 1} מתוך {total} <Help term="triangle" />
        </p>
        <button type="button" disabled={index === 0} onClick={() => onMove(-1)} className="bg-[var(--gray-1)] px-4 py-2 text-sm shadow-sm hover:bg-[var(--gray-2)] disabled:opacity-40">
          הקודמת
        </button>
        <button type="button" disabled={index >= total - 1} onClick={() => onMove(1)} className="bg-[var(--gray-1)] px-4 py-2 text-sm shadow-sm hover:bg-[var(--gray-2)] disabled:opacity-40">
          הבאה
        </button>
        <Caption>"הבאה" ו"הקודמת" עוברות בין השלשות. לחיצה על צלע או על כרטיס מתמקדת בזוג אחד.</Caption>
      </div>
      <p className="text-base">
        <span className="insight">{tri.map(domainName).join(", ")}: כל אחת תלויה בשתיים האחרות.</span> שינוי באחת מחייב לבדוק את שתיהן. בשלשה יש {all.length} הנחיות.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="grid items-start gap-3 xl:grid-cols-[1.1fr_1fr]">
          <svg viewBox="0 0 600 480" className="mx-auto max-h-[52vh] w-full" role="img" aria-label={`משולש: ${tri.map(domainName).join(", ")}`}>
            {pairs.map((p) => {
              const e = findEdge(p[0], p[1]);
              const A = P[p[0]];
              const B = P[p[1]];
              const n = ideasFor(p[0], p[1]).length;
              const mx = (A.x + B.x) / 2;
              const my = (A.y + B.y) / 2;
              const on = isOn(p);
              return (
                <g key={key2(p[0], p[1])} className="cursor-pointer" onClick={() => onPair(on ? null : p)} role="button" aria-label={`צלע: ${domainName(p[0])} ו${domainName(p[1])}`}>
                  <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={on ? "var(--color-burgundy)" : "var(--gray-3)"} strokeWidth={on ? 7 : e?.declaredBy === "שניהם" ? 4 : 2.5} strokeDasharray={e?.declaredBy === "שניהם" ? undefined : "10 8"} />
                  <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="transparent" strokeWidth={30} />
                  <rect x={mx - 78} y={my - 18} width={156} height={36} fill={on ? "var(--color-insight)" : "#ffffff"} stroke="var(--gray-2)" />
                  <text x={mx} y={my + 6} textAnchor="middle" fontSize={15} fill="var(--gray-5)">{`${kindLabel(e).replace("ממשק ", "")}, ${n} הנחיות`}</text>
                </g>
              );
            })}
            {tri.map(node)}
          </svg>
          <div className="grid gap-2">
            {pairs.map((p) => {
              const on = isOn(p);
              const list = ideasFor(p[0], p[1]);
              return (
                <button
                  key={key2(p[0], p[1])}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onPair(on ? null : p)}
                  className={`space-y-1 p-3 text-right text-sm shadow-sm ${on ? "bg-[var(--color-insight)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                >
                  <span className="flex flex-wrap items-center gap-1 font-bold">
                    <LayerIcon id={p[0]} size={16} />
                    <LayerIcon id={p[1]} size={16} />
                    {domainName(p[0])} ו{domainName(p[1])}
                  </span>
                  {list.length === 0 ? <span className="block text-[var(--gray-4)]">אין עדיין הנחיה מנוסחת.</span> : list.map((i) => <span key={i.id} className="block">{i.directive}</span>)}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-2">
          <Caption>{pair ? `במודל: ${domainName(pair[0])} ו${domainName(pair[1])}. לחיצה נוספת על הזוג מחזירה לשלשה.` : "במודל: שלוש השכבות מודגשות. גררו כדי לסובב."}</Caption>
          <div className="relative h-[58vh] min-h-[360px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.12)]">
            <OptimalScene objects={OPTIMAL_OBJECTS} activeLayers={active} activeObjects={none} view="iso" onPick={() => undefined} />
          </div>
          <a href={`#/optimal?layers=${(pair ?? tri).slice(0, 2).join(",")}`} className="inline-block bg-[var(--color-burgundy)] px-4 py-2 text-sm font-medium text-white shadow-sm">
            פתח במודל האופטימלי, עם המדידה של כל הנחיה
          </a>
        </div>
      </div>
    </div>
  );
}

// שכבת-העל: ארבעה עקרונות מנחים, כל אחד מסגרת שמסמנת את השכבות שהוא מחייב לתאם
function PrincipleBar({ active, onPick }: { active: string | null; onPick: (id: string) => void }) {
  return (
    <div className="space-y-1" role="group" aria-label="עקרונות מנחים">
      <Caption>
        שכבת-על, עקרונות מנחים: לחיצה מסמנת במסגרת את השכבות שהעיקרון מחייב לתאם. <Help term="principle" />
      </Caption>
      <div className="grid grid-cols-2 gap-1 md:grid-cols-4">
        {PRINCIPLES.map((p) => {
          const on = active === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(p.id)}
              className={`flex items-baseline justify-between gap-2 border-r-[3px] border-[var(--color-burgundy)] px-2 py-1.5 text-right text-sm transition ${on ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-white shadow-sm hover:bg-[var(--gray-1)]"}`}
            >
              <span className="font-medium">{p.name}</span>
              <span className={`text-[11px] ${on ? "opacity-80" : "text-[var(--gray-4)]"}`}>{p.members.length} שכבות</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PrincipleCard({ p, onClose }: { p: Principle; onClose: () => void }) {
  const layers = useMemo(() => new Set(p.members.map((m) => m.layer)), [p]);
  const none = useMemo(() => new Set<string>(), []);
  const ok = p.sources.filter((x) => x.verdict === "אומת").length;
  const shown = p.members.length > 10 ? p.members.filter((m) => m.layer === p.lead) : p.members;
  return (
    <aside className="space-y-3 bg-white p-4 text-sm shadow-[0_1px_8px_rgba(0,0,0,0.1)] lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto" aria-live="polite" style={{ borderRight: "4px solid var(--color-burgundy)" }}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold">
          {p.name} <span className="text-sm font-normal text-[var(--gray-4)]">{p.short}</span>
        </h2>
        <button type="button" onClick={onClose} className="bg-[var(--gray-1)] px-2 py-1 text-xs shadow-sm hover:bg-[var(--gray-2)]">נקה בחירה</button>
      </div>
      <p className="text-base"><span className="insight">{p.insight}.</span></p>
      <p className="text-[var(--gray-5)]"><Rich text={p.what} /></p>
      <KeyFigures
        items={[
          { label: "שכבות", value: p.members.length },
          { label: "מקורות שאומתו", value: `${ok}/${p.sources.length}`, tone: ok === p.sources.length ? "ok" : "warn" },
          { label: "פרשנות", value: p.members.filter((m) => m.basis === "פרשנות").length },
        ]}
      />
      <Slot title={SLOT.visual}>
        <div className="h-[200px] bg-white shadow-[inset_0_0_0_1px_var(--gray-2)]">
          <OptimalScene objects={OPTIMAL_OBJECTS} activeLayers={layers} activeObjects={none} view="iso" onPick={() => undefined} labels={false} />
        </div>
      </Slot>
      <Slot title={SLOT.question} extra={<Help term="questions" />}>
        <div className="space-y-0.5 border-r-2 border-[var(--color-burgundy)] pr-2">
          <p className="font-bold">{p.question}</p>
          <p className="text-[var(--gray-5)]"><span className="text-xs text-[var(--gray-4)]">תשובה מוצעת: </span><Rich text={p.answer} /></p>
        </div>
      </Slot>
      <Slot title={`${SLOT.guidelines}: מה כל שכבה עושה`}>
        <ul className="space-y-1">
          {shown.map((m) => (
            <li key={m.layer} className="flex items-start gap-1.5">
              <LayerIcon id={m.layer} size={15} className="mt-0.5" />
              <span>
                <strong>{domainName(m.layer)}</strong>
                {p.lead === m.layer && <span className="mr-1 bg-[var(--color-ink)] px-1 text-[10px] text-[var(--color-paper)]">מובילה</span>}
                : {m.role}
                {m.basis === "פרשנות" && <span className="mr-1 text-xs text-[var(--gray-4)]">(פרשנות <Help term="interpretation" />)</span>}
              </span>
            </li>
          ))}
        </ul>
        {p.members.length > 10 && <p className="text-[var(--gray-5)]">וכל <strong>15</strong> השכבות האחרות: עלות מחזור חיים ותכנון תחזוקה כבר באפיון.</p>}
      </Slot>
      <Slot title={SLOT.source} extra={<Help term="sourceUnverified" />}>
        <SourceList sources={p.sources} />
      </Slot>
    </aside>
  );
}
