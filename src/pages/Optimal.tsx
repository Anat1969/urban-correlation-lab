import { useMemo, useState } from "react";
import { DOMAINS, domainName } from "../data/infra";
import { CATEGORY_LABEL, DOMAIN_CATEGORY, type Category } from "../data/infra-visual";
import { IDEAS } from "../data/ideas";
import { NON_SPATIAL, OPTIMAL_OBJECTS, ROLE } from "../data/optimal-model";
import { checkOptimal, type RuleCheck } from "../engine/optimal-check";
import { LAYER_COLOR, OptimalScene } from "../scene/OptimalScene";
import { SectionView } from "../scene/SectionView";

type View = "iso" | "top" | "section";

const VIEWS: { id: View; label: string; hint: string }[] = [
  { id: "iso", label: "מבט כללי", hint: "הבניין, החצר והרחוב" },
  { id: "top", label: "תוכנית", hint: "מבט מלמעלה" },
  { id: "section", label: "חתך רחוב", hint: "העומקים והמרחקים מתחת לקרקע" },
];

const CATS = Object.keys(CATEGORY_LABEL) as Category[];

function layersFromHash(): string[] {
  const q = window.location.hash.split("?")[1];
  if (!q) return [];
  const v = new URLSearchParams(q).get("layers");
  return v ? v.split(",").filter((id) => DOMAINS.some((d) => d.id === id)) : [];
}

// המודל האופטימלי: אידיאל תיאורטי לפי טיפולוגיה, שבו כל 16 התשתיות ממוקמות לפי ההנחיות.
export function Optimal() {
  const checks = useMemo(() => checkOptimal(), []);
  const spatial = checks.filter((c) => c.ok !== null);
  const met = spatial.filter((c) => c.ok).length;
  const initial = layersFromHash();
  const [layer, setLayer] = useState<string | null>(initial[0] ?? null);
  const [pair, setPair] = useState<string | null>(initial[1] ?? null);
  const [rule, setRule] = useState<string | null>(null);
  const [objId, setObjId] = useState<string | null>(null);
  const [view, setView] = useState<View>("iso");

  const activeLayers = useMemo(() => new Set([layer, pair].filter(Boolean) as string[]), [layer, pair]);
  const activeObjects = useMemo(() => {
    if (objId) return new Set([objId]);
    const c = rule ? checks.find((x) => x.ideaId === rule) : null;
    return new Set(c ? c.objectIds : []);
  }, [rule, objId, checks]);

  const pickLayer = (id: string | null) => {
    setLayer(id === layer && !pair ? null : id);
    setPair(null);
    setRule(null);
    setObjId(null);
  };
  const pickObject = (id: string | null) => {
    if (!id) return pickLayer(null);
    const o = OPTIMAL_OBJECTS.find((x) => x.id === id)!;
    setLayer(o.layer);
    setPair(null);
    setRule(null);
    setObjId(id);
  };

  const layerChecks: RuleCheck[] = layer
    ? checks.filter((c) => {
        const idea = IDEAS.find((i) => i.id === c.ideaId)!;
        return idea.layers.includes(layer) && (!pair || idea.layers.includes(pair));
      })
    : [];
  const layerObjects = layer ? OPTIMAL_OBJECTS.filter((o) => o.layer === layer) : [];
  const uniqueObjects = layerObjects.filter((o, i) => layerObjects.findIndex((x) => x.label === o.label) === i);
  const partners = layer
    ? [...new Set(IDEAS.filter((i) => i.layers.includes(layer)).map((i) => (i.layers[0] === layer ? i.layers[1] : i.layers[0])))]
    : [];
  const selectedObj = objId ? OPTIMAL_OBJECTS.find((o) => o.id === objId) : null;

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold md:text-3xl">המודל האופטימלי</h1>
          <p className="text-sm md:text-base">
            <span className="insight">כל תשתית במקום שמשרת גם את האחרות.</span>{" "}
            <strong>{met}</strong> מתוך <strong>{spatial.length}</strong> הנחיות מרחביות מתקיימות במודל, בבדיקה על הגיאומטריה.
          </p>
          <p className="text-xs text-[var(--gray-4)]">אידיאל תיאורטי לטיפולוגיה של בניין מגורים ורחוב מקומי. המידות והמרחקים הם הנחה לכיול מול מומחים, לא תקן.</p>
        </div>
        <div role="group" aria-label="מבט" className="flex gap-1">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              title={v.hint}
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
              className={`px-3 py-2 text-sm font-medium shadow-sm transition ${view === v.id ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.618fr_1fr]">
        <div className="relative h-[52vh] min-h-[340px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.12)] lg:h-[calc(100vh-190px)]">
          {view === "section" ? (
            <SectionView activeLayers={activeLayers} activeObjects={activeObjects} onPick={pickObject} />
          ) : (
            <>
              <OptimalScene objects={OPTIMAL_OBJECTS} activeLayers={activeLayers} activeObjects={activeObjects} view={view} onPick={pickObject} />
              <p className="pointer-events-none absolute bottom-2 right-3 text-xs text-[var(--gray-4)]">גררו לסיבוב, גלגלת לקירוב, לחיצה על רכיב בוחרת אותו</p>
            </>
          )}
        </div>

        <aside className="space-y-4 lg:h-[calc(100vh-190px)] lg:overflow-y-auto" aria-live="polite">
          <div className="space-y-2" role="group" aria-label="תשתיות">
            {CATS.map((cat) => (
              <div key={cat} className="flex flex-wrap items-center gap-1">
                <span className="w-24 shrink-0 text-xs text-[var(--gray-4)]">{CATEGORY_LABEL[cat]}</span>
                {DOMAINS.filter((d) => DOMAIN_CATEGORY[d.id] === cat).map((d) => {
                  const on = activeLayers.has(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => pickLayer(d.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 text-sm shadow-sm transition ${on ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                    >
                      <span className="inline-block h-2.5 w-2.5" style={{ background: LAYER_COLOR[d.id] }} aria-hidden="true" />
                      {d.name}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {!layer ? (
            <div className="space-y-2 bg-[var(--gray-1)] p-4 text-sm">
              <p className="font-medium">בחרו תשתית, או לחצו על רכיב במודל.</p>
              <p className="text-[var(--gray-4)]">התשתית תודגש במודל, ולידה יופיעו התפקיד שלה, ההנחיות שהיא מממשת, והבדיקה של כל הנחיה.</p>
              <p className="text-[var(--gray-4)]">"חתך רחוב" מראה את הצנרת מתחת לקרקע: חשמל, מים, ניקוז וביוב, כל אחד בעומק ובמרחק משלו.</p>
            </div>
          ) : (
            <div className="space-y-3 bg-white p-4 text-sm shadow-[0_1px_8px_rgba(0,0,0,0.1)]" style={{ borderRight: `4px solid ${LAYER_COLOR[layer]}` }}>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {domainName(layer)}
                  {pair && <> ו{domainName(pair)}</>}
                </h2>
                <button type="button" onClick={() => pickLayer(null)} className="bg-[var(--gray-1)] px-2 py-1 text-xs shadow-sm hover:bg-[var(--gray-2)]">
                  נקה בחירה
                </button>
              </div>
              <p><span className="insight">{ROLE[layer]}</span></p>
              {NON_SPATIAL[layer] && <p className="text-[var(--gray-4)]">{NON_SPATIAL[layer]}</p>}

              {selectedObj && (
                <p className="border-r-2 border-[var(--color-ink)] pr-2">
                  נבחר: <strong>{selectedObj.label}</strong>
                  {selectedObj.underground && <span className="text-[var(--gray-4)]"> (מתחת לקרקע)</span>}
                </p>
              )}

              {uniqueObjects.length > 0 && (
                <div className="space-y-1">
                  <p className="font-medium">במודל</p>
                  <div className="flex flex-wrap gap-1">
                    {uniqueObjects.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        aria-pressed={objId === o.id}
                        onClick={() => { setObjId(objId === o.id ? null : o.id); setRule(null); }}
                        className={`px-2 py-1 text-xs shadow-sm ${objId === o.id ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="font-medium">הנחיות ({layerChecks.length})</p>
                {layerChecks.length === 0 && <p className="text-[var(--gray-4)]">אין הנחיה מנוסחת לשילוב הזה.</p>}
                {layerChecks.map((c) => {
                  const idea = IDEAS.find((i) => i.id === c.ideaId)!;
                  const other = idea.layers[0] === layer ? idea.layers[1] : idea.layers[0];
                  const on = rule === c.ideaId;
                  return (
                    <button
                      key={c.ideaId}
                      type="button"
                      aria-pressed={on}
                      onClick={() => { setRule(on ? null : c.ideaId); setObjId(null); }}
                      className={`block w-full space-y-1 p-2 text-right shadow-sm transition ${on ? "bg-[var(--color-insight)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[var(--gray-4)]">עם {domainName(other)}</span>
                        <Status c={c} />
                      </span>
                      <span className="block font-medium">{idea.directive}</span>
                      {on && (
                        <span className="block space-y-1 pt-1 text-xs">
                          <span className="block">במודל: <strong>{c.measured}</strong></span>
                          <span className="block text-[var(--gray-4)]">יעד: {c.threshold} ({c.basis})</span>
                          <span className="block text-[var(--gray-4)]">{idea.rationale}</span>
                          <span className="block">לאימות בשטח: {idea.verify}</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {partners.length > 0 && (
                <div className="space-y-1">
                  <p className="font-medium">מחוברת אל</p>
                  <div className="flex flex-wrap gap-1">
                    {partners.map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={pair === p}
                        onClick={() => { setPair(pair === p ? null : p); setRule(null); setObjId(null); }}
                        className={`flex items-center gap-1.5 px-2 py-1 text-xs shadow-sm ${pair === p ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                      >
                        <span className="inline-block h-2 w-2" style={{ background: LAYER_COLOR[p] }} aria-hidden="true" />
                        {domainName(p)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function Status({ c }: { c: RuleCheck }) {
  if (c.ok === null) return <span className="px-1.5 text-xs text-[var(--gray-4)]">לא במרחב</span>;
  return c.ok ? (
    <span className="bg-[#e3f1e4] px-1.5 text-xs font-medium text-[#1f5a2a]">מתקיים במודל</span>
  ) : (
    <span className="bg-[#fbe3e1] px-1.5 text-xs font-medium text-[#a3180f]">לא מתקיים</span>
  );
}
