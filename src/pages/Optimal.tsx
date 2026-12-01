import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DOMAINS, domainName } from "../data/infra";
import { CATEGORY_LABEL, DOMAIN_CATEGORY, type Category } from "../data/infra-visual";
import { IDEAS } from "../data/ideas";
import { NON_SPATIAL, OPTIMAL_OBJECTS, ROLE } from "../data/optimal-model";
import { checkOptimal, type RuleCheck } from "../engine/optimal-check";
import { LAYER_COLOR, OptimalScene, type SceneControls } from "../scene/OptimalScene";
import { SectionView } from "../scene/SectionView";
import { LayerIcon } from "../components/LayerIcon";
import { Help } from "../components/Help";
import { Caption, Intro } from "../components/Explain";
import { LAYER_QUESTIONS } from "../data/layer-questions";
import type { Term } from "../data/glossary";

type View = "iso" | "top" | "section";

const VIEWS: { id: View; label: string; hint: string; term: Term }[] = [
  { id: "iso", label: "מבט כללי", hint: "הבניין, החצר והרחוב", term: "viewIso" },
  { id: "top", label: "תוכנית", hint: "מבט מלמעלה", term: "viewTop" },
  { id: "section", label: "חתך רחוב", hint: "העומקים והמרחקים מתחת לקרקע", term: "viewSection" },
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
  const [playing, setPlaying] = useState(false);
  const [xray, setXray] = useState(false);
  const [labels, setLabels] = useState(true);
  const [showInfo, setShowInfo] = useState(() => window.innerWidth >= 768);
  const [fs, setFs] = useState(false);
  const ctl = useRef<SceneControls | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => setFs(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stageRef.current?.requestFullscreen?.();
  };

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
  const n = (pred: (id: string) => boolean) => OPTIMAL_OBJECTS.filter((o) => pred(o.id)).length;
  const counts = `${n((id) => id.startsWith("tree"))} עצים · ${n((id) => id.startsWith("lamp") || id.startsWith("lowLamp"))} עמודי תאורה · ${OPTIMAL_OBJECTS.filter((o) => o.underground).length} קווי צנרת · ${n((id) => id.startsWith("sewerLid") || id === "waterBox" || id.startsWith("inlet"))} מכסים`;
  const xrayOn = xray || OPTIMAL_OBJECTS.some((o) => o.underground && (activeObjects.size > 0 ? activeObjects.has(o.id) : activeLayers.has(o.layer)));

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-bold md:text-3xl">
            המודל האופטימלי <Help term="optimal" />
          </h1>
          <p className="text-sm md:text-base">
            <span className="insight">כל תשתית במקום שמשרת גם את האחרות.</span>{" "}
            <strong>{met}</strong> מתוך <strong>{spatial.length}</strong> הנחיות מרחביות מתקיימות במודל, בבדיקה על הגיאומטריה. <Help term="met" />
          </p>
        </div>
      </header>
      <Intro
        see={<>בניין מגורים, חצר ורחוב, ובהם <strong>16 תשתיות</strong>, כל אחת במקום שההנחיות מגדירות. אידיאל תיאורטי, לא אתר אמיתי.</>}
        doIt={<>לחצו על <strong>שכבה</strong> כדי להדגיש אותה, על <strong>הנחיה</strong> כדי לראות את המדידה, או על <strong>רכיב</strong> במודל.</>}
        learn={<>איך כל תשתית משרתת את האחרות, <strong>באיזה מרחק ובאיזה עומק</strong>, ומה צריך לבדוק בתכנית אמיתית.</>}
      />

      <div className="grid gap-4 lg:grid-cols-[1.618fr_1fr]">
        <div ref={stageRef} className={`space-y-2 ${fs ? "flex h-screen flex-col bg-white p-3" : ""}`}>
          <div className={`relative bg-white shadow-[0_1px_8px_rgba(0,0,0,0.12)] ${fs ? "min-h-0 flex-1" : "h-[52vh] min-h-[340px] lg:h-[calc(100vh-250px)]"}`}>
            {view === "section" ? (
              <SectionView activeLayers={activeLayers} activeObjects={activeObjects} onPick={pickObject} />
            ) : (
              <OptimalScene
                objects={OPTIMAL_OBJECTS}
                activeLayers={activeLayers}
                activeObjects={activeObjects}
                view={view}
                onPick={pickObject}
                playing={playing}
                xray={xray}
                labels={labels}
                controlRef={ctl}
              />
            )}
            {showInfo ? (
              <div className="absolute left-3 top-3 z-10 w-60 space-y-1.5 bg-white/75 p-3 text-xs shadow-md backdrop-blur-sm" aria-label="מידע על המודל">
                <div className="flex items-center justify-between">
                  <span className="font-bold">על המודל</span>
                  <button type="button" onClick={() => setShowInfo(false)} className="px-1 text-[var(--gray-4)] hover:text-[var(--color-ink)]" aria-label="הסתר מידע">הסתר</button>
                </div>
                <p><strong>16</strong> שכבות · <strong>{OPTIMAL_OBJECTS.length}</strong> רכיבים</p>
                <p><strong>{met}</strong> מתוך <strong>{spatial.length}</strong> הנחיות מתקיימות</p>
                <p className="text-[var(--gray-5)]">{counts}</p>
                {layer && (
                  <p className="flex items-center gap-1 border-t border-[var(--gray-2)] pt-1.5">
                    <LayerIcon id={layer} size={14} />
                    <strong>{domainName(layer)}</strong>: {layerObjects.length} רכיבים, {layerChecks.length} הנחיות, {layerChecks.filter((c) => c.ok).length} מתקיימות
                  </p>
                )}
                {playing && view !== "section" && <p className="text-[var(--gray-5)]">בתנועה: זרימה בצינורות, זרם בכבל, רוח בעצים, תנועה ברחוב.</p>}
                {xrayOn && view !== "section" && <p className="text-[var(--gray-5)]">הקרקע שקופה: רואים את הצנרת בעומקים שלה.</p>}
              </div>
            ) : (
              <button type="button" onClick={() => setShowInfo(true)} className="absolute left-3 top-3 z-10 bg-white/80 px-2 py-1 text-xs shadow-sm backdrop-blur-sm">
                מידע על המודל
              </button>
            )}
          </div>

          <div className="space-y-1">
            <Caption>{view === "section" ? "בחתך: לחיצה על רכיב בוחרת אותו. סיבוב וזום פועלים בתלת-ממד." : "הפעלה מראה את התשתיות בפעולה. גררו במודל לסיבוב, או השתמשו בכפתורים."}</Caption>
            <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="פקדי המודל">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                disabled={view === "section"}
                aria-pressed={playing}
                className="flex items-center gap-2 bg-[var(--color-burgundy)] px-4 py-2.5 text-sm font-bold text-white shadow-md disabled:opacity-40"
              >
                <Glyph d={playing ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M8 5l11 7-11 7z"} fill />
                {playing ? "עצירה" : "הפעלה"}
              </button>
              <span className="mx-1 h-8 w-px bg-[var(--gray-2)]" aria-hidden="true" />
              {VIEWS.map((v) => (
                <span key={v.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    title={v.hint}
                    aria-pressed={view === v.id}
                    onClick={() => setView(v.id)}
                    className={`px-3 py-2.5 text-sm font-medium shadow-sm transition ${view === v.id ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                  >
                    {v.label}
                  </button>
                  <Help term={v.term} />
                </span>
              ))}
              <span className="mx-1 h-8 w-px bg-[var(--gray-2)]" aria-hidden="true" />
              <Tool label="סיבוב ימינה" off={view === "section"} onClick={() => ctl.current?.rotate(-30)} d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5" />
              <Tool label="סיבוב שמאלה" off={view === "section"} onClick={() => ctl.current?.rotate(30)} d="M20 12a8 8 0 1 1-3-6.2M20 4v5h-5" />
              <Tool label="קירוב" off={view === "section"} onClick={() => ctl.current?.zoom(0.75)} d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M11 8v6M8 11h6" />
              <Tool label="הרחקה" off={view === "section"} onClick={() => ctl.current?.zoom(1.33)} d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M8 11h6" />
              <Tool label="איפוס תצוגה" off={view === "section"} onClick={() => ctl.current?.reset()} d="M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
              <Tool label={fs ? "יציאה ממסך מלא" : "מסך מלא"} onClick={toggleFs} d={fs ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} />
              <span className="mx-1 h-8 w-px bg-[var(--gray-2)]" aria-hidden="true" />
              <Toggle label="מתחת לקרקע" on={xrayOn} off={view === "section"} onClick={() => setXray((x) => !x)} />
              <Toggle label="תוויות" on={labels} off={view === "section"} onClick={() => setLabels((x) => !x)} />
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:h-[calc(100vh-190px)] lg:overflow-y-auto" aria-live="polite">
          <div className="space-y-2" role="group" aria-label="תשתיות">
            <Caption>
              לחיצה על שכבה מדגישה אותה במודל ופותחת את ההנחיות שלה. לחיצה נוספת מבטלת. <Help term="layer" />
            </Caption>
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
                      <LayerIcon id={d.id} size={16} onDark={on} />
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
              <p className="text-[var(--gray-4)]">התשתית תודגש במודל, ולידה יופיעו התפקיד שלה, השאלות לבדיקה עם תשובה מוצעת, וההנחיות עם הבדיקה של כל אחת.</p>
              <p className="text-[var(--gray-4)]">שאלה טובה להתחלה: <strong>איפה עובר הביוב ביחס למים?</strong> בחרו "ביוב" ועברו ל"חתך רחוב".</p>
            </div>
          ) : (
            <div className="space-y-3 bg-white p-4 text-sm shadow-[0_1px_8px_rgba(0,0,0,0.1)]" style={{ borderRight: `4px solid ${LAYER_COLOR[layer]}` }}>
              <div className="flex items-start justify-between gap-2">
                <h2 className="flex flex-wrap items-center gap-1.5 text-lg font-bold">
                  <LayerIcon id={layer} size={22} />
                  {domainName(layer)}
                  {pair && (
                    <>
                      <span className="font-normal text-[var(--gray-4)]">ו</span>
                      <LayerIcon id={pair} size={22} />
                      {domainName(pair)}
                    </>
                  )}
                </h2>
                <button type="button" onClick={() => pickLayer(null)} className="bg-[var(--gray-1)] px-2 py-1 text-xs shadow-sm hover:bg-[var(--gray-2)]">
                  נקה בחירה
                </button>
              </div>
              <p><span className="insight">{ROLE[layer]}</span></p>
              {NON_SPATIAL[layer] && <p className="text-[var(--gray-4)]">{NON_SPATIAL[layer]}</p>}

              {!pair && (LAYER_QUESTIONS[layer] ?? []).length > 0 && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1 font-medium">שאלות לבדיקת תכנית <Help term="questions" /></p>
                  {LAYER_QUESTIONS[layer].map((x) => (
                    <div key={x.q} className="space-y-0.5 border-r-2 pr-2" style={{ borderColor: LAYER_COLOR[layer] }}>
                      <p className="font-medium">{x.q}</p>
                      <p className="text-[var(--gray-5)]"><span className="text-xs text-[var(--gray-4)]">תשובה מוצעת: </span>{x.a}</p>
                    </div>
                  ))}
                </div>
              )}

              {selectedObj && (
                <p className="border-r-2 border-[var(--color-ink)] pr-2">
                  נבחר: <strong>{selectedObj.label}</strong>
                  {selectedObj.underground && <span className="text-[var(--gray-4)]"> (מתחת לקרקע)</span>}
                </p>
              )}

              {uniqueObjects.length > 0 && (
                <div className="space-y-1">
                  <p className="font-medium">במודל</p>
                  <Caption>לחיצה על רכיב מבליטה רק אותו.</Caption>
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
                <p className="flex items-center gap-1 font-medium">הנחיות ({layerChecks.length}) <Help term="guideline" /></p>
                <Caption>לחיצה על הנחיה מבליטה במודל את הרכיבים שלה ומראה מה נמדד מול היעד.</Caption>
                {layerChecks.length === 0 && <p className="text-[var(--gray-4)]">אין הנחיה מנוסחת לשילוב הזה.</p>}
                {layerChecks.map((c) => {
                  const idea = IDEAS.find((i) => i.id === c.ideaId)!;
                  const other = idea.layers[0] === layer ? idea.layers[1] : idea.layers[0];
                  const on = rule === c.ideaId;
                  return (
                    <div key={c.ideaId} className={`shadow-sm transition ${on ? "bg-[var(--color-insight)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => { setRule(on ? null : c.ideaId); setObjId(null); }}
                      className="block w-full space-y-1 p-2 text-right"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 text-xs text-[var(--gray-4)]"><LayerIcon id={other} size={14} />עם {domainName(other)}</span>
                        <Status c={c} />
                      </span>
                      <span className="block font-medium">{idea.directive}</span>
                    </button>
                    {on && (
                      <div className="space-y-1 px-2 pb-2 text-xs">
                        <p>במודל: <strong>{c.measured}</strong></p>
                        <p className="flex flex-wrap items-center gap-1 text-[var(--gray-5)]">יעד: {c.threshold} ({c.basis}) <Help term={c.basis === "מקור" ? "basisSource" : c.basis === "הנחה" ? "basisAssumption" : "nonSpatial"} /></p>
                        <p className="text-[var(--gray-5)]">למה: {idea.rationale}</p>
                        <p>לאימות בשטח: {idea.verify}</p>
                      </div>
                    )}
                    </div>
                  );
                })}
              </div>

              {partners.length > 0 && (
                <div className="space-y-1">
                  <p className="font-medium">מחוברת אל</p>
                  <Caption>לחיצה על שכבה מחוברת מציגה את שתיהן יחד ואת ההנחיות המשותפות.</Caption>
                  <div className="flex flex-wrap gap-1">
                    {partners.map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={pair === p}
                        onClick={() => { setPair(pair === p ? null : p); setRule(null); setObjId(null); }}
                        className={`flex items-center gap-1.5 px-2 py-1 text-xs shadow-sm ${pair === p ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
                      >
                        <LayerIcon id={p} size={14} onDark={pair === p} />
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

function Glyph({ d, fill = false }: { d: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function Tool({ label, d, onClick, off = false }: { label: string; d: string; onClick: () => void; off?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={off} onClick={onClick} className="flex items-center gap-1.5 bg-[var(--gray-1)] px-3 py-2.5 text-sm shadow-sm hover:bg-[var(--gray-2)] disabled:opacity-40">
      <Glyph d={d} />
      <span className="hidden xl:inline">{label}</span>
    </button>
  );
}

function Toggle({ label, on, onClick, off = false }: { label: string; on: boolean; onClick: () => void; off?: boolean }): ReactNode {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={off}
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2.5 text-sm shadow-sm disabled:opacity-40 ${on ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}
    >
      <span className={`inline-block h-3 w-3 border-2 ${on ? "border-[var(--color-paper)] bg-[var(--color-paper)]" : "border-[var(--gray-4)]"}`} aria-hidden="true" />
      {label}
    </button>
  );
}
