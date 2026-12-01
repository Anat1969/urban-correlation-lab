import { useEffect, useMemo, useRef, useState } from "react";
import { DOMAINS, domainName } from "../data/infra";
import { CATEGORY_LABEL, DOMAIN_CATEGORY, type Category } from "../data/infra-visual";
import { IDEAS } from "../data/ideas";
import { NON_SPATIAL, OPTIMAL_OBJECTS, ROLE } from "../data/optimal-model";
import { checkOptimal, type RuleCheck } from "../engine/optimal-check";
import { LAYER_COLOR, OptimalScene, type Palette, type SceneControls } from "../scene/OptimalScene";
import { SectionView } from "../scene/SectionView";
import { LayerIcon } from "../components/LayerIcon";
import { Help } from "../components/Help";
import { Caption, Intro } from "../components/Explain";
import { KeyFigures, Rich, Slot, SLOT } from "../components/Slots";
import { linksFor, pairQuestion } from "../data/doc-links";
import { LAYER_QUESTIONS } from "../data/layer-questions";
import type { Term } from "../data/glossary";

type View = "iso" | "top" | "section";

const VIEWS: { id: View; label: string; hint: string; term: Term }[] = [
  { id: "iso", label: "מבט כללי", hint: "הבניין, החצר והרחוב", term: "viewIso" },
  { id: "top", label: "תוכנית", hint: "מבט מלמעלה", term: "viewTop" },
  { id: "section", label: "חתך רחוב", hint: "העומקים והמרחקים מתחת לקרקע", term: "viewSection" },
];

const CATS = Object.keys(CATEGORY_LABEL) as Category[];
const VIEW_ICON: Record<View, string> = {
  iso: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5",
  top: "M4 4h16v16H4zM4 12h16M12 4v16",
  section: "M3 10h18M3 14h4M10 14h4M17 14h4M6 18h.01M12 19h.01M18 18h.01",
};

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
  const [palette, setPalette] = useState<Palette>("systems");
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
          <div className={`relative bg-white shadow-[0_1px_8px_rgba(0,0,0,0.12)] ${fs ? "min-h-0 flex-1" : "h-[52vh] min-h-[340px] lg:h-[calc(100vh-235px)]"}`}>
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
                palette={palette}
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
            <div
              role="toolbar"
              aria-label="פקדי המודל"
              className="absolute bottom-3 left-1/2 z-10 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-0.5 bg-white/70 px-2 py-1 shadow-sm backdrop-blur-sm"
            >
              <Icon label={playing ? "עצירה" : "הפעלה"} hint="תשתיות בפעולה: זרימה, זרם, רוח ותנועה" accent off={view === "section"} onClick={() => setPlaying((p) => !p)} d={playing ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M8 5l11 7-11 7z"} fill />
              <Sep />
              {VIEWS.map((v) => (
                <Icon key={v.id} label={v.label} hint={v.hint} pressed={view === v.id} onClick={() => setView(v.id)} d={VIEW_ICON[v.id]} />
              ))}
              <Sep />
              <Icon label="סיבוב ימינה" off={view === "section"} onClick={() => ctl.current?.rotate(-30)} d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5" />
              <Icon label="סיבוב שמאלה" off={view === "section"} onClick={() => ctl.current?.rotate(30)} d="M20 12a8 8 0 1 1-3-6.2M20 4v5h-5" />
              <Icon label="קירוב" off={view === "section"} onClick={() => ctl.current?.zoom(0.75)} d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M11 8v6M8 11h6" />
              <Icon label="הרחקה" off={view === "section"} onClick={() => ctl.current?.zoom(1.33)} d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M8 11h6" />
              <Icon label="איפוס תצוגה" off={view === "section"} onClick={() => ctl.current?.reset()} d="M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
              <Sep />
              <Icon label="מתחת לקרקע" hint="קרקע שקופה: הצנרת בעומקים שלה" pressed={xrayOn} off={view === "section"} onClick={() => setXray((x) => !x)} d="M3 9h18M5 13h14M7 17h10M12 3v4" />
              <Icon label="תוויות" hint="שמות ומידות על הרכיבים" pressed={labels} off={view === "section"} onClick={() => setLabels((x) => !x)} d="M4 6h10l4 4-4 4H4zM7 10h4" />
              <Icon label={palette === "systems" ? "צבע לפי תשתית" : "תצוגה מציאותית"} hint={palette === "systems" ? "לחיצה עוברת לחומרים מציאותיים" : "לחיצה חוזרת לצבע לפי תשתית"} pressed={palette === "systems"} off={view === "section"} onClick={() => setPalette((x) => (x === "systems" ? "real" : "systems"))} d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-2 3-4a8 8 0 0 0-9-8zM7.5 11.5h.01M10 7.5h.01M15 8h.01" />
              <Icon label={fs ? "יציאה ממסך מלא" : "מסך מלא"} onClick={toggleFs} d={fs ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} />
            </div>
          </div>

        </div>

        <aside className="space-y-4 lg:h-[calc(100vh-235px)] lg:overflow-y-auto" aria-live="polite">
          <div className="space-y-2" role="group" aria-label="תשתיות">
            <Caption>
              לחיצה על שכבה מדגישה אותה במודל ופותחת את ההנחיות שלה. לחיצה נוספת מבטלת. <Help term="layer" />
            </Caption>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {CATS.flatMap((cat) => DOMAINS.filter((d) => DOMAIN_CATEGORY[d.id] === cat)).map((d) => {
                const on = activeLayers.has(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={on}
                    title={CATEGORY_LABEL[DOMAIN_CATEGORY[d.id]]}
                    onClick={() => pickLayer(d.id)}
                    className={`flex items-center gap-2 border-r-[3px] px-2 py-1.5 text-right text-sm transition ${on ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-white hover:bg-[var(--gray-1)]"}`}
                    style={{ borderColor: LAYER_COLOR[d.id] }}
                  >
                    <LayerIcon id={d.id} size={16} onDark={on} />
                    <span className="truncate">{d.name}</span>
                  </button>
                );
              })}
            </div>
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
              <p className="text-base"><span className="insight">{ROLE[layer]}</span></p>
              {NON_SPATIAL[layer] && <p className="text-[var(--gray-5)]">{NON_SPATIAL[layer]}</p>}
              <KeyFigures
                items={[
                  { label: "רכיבים במודל", value: layerObjects.length },
                  { label: "הנחיות", value: layerChecks.length },
                  { label: "מתקיימות", value: `${layerChecks.filter((c) => c.ok).length}/${layerChecks.filter((c) => c.ok !== null).length}`, tone: layerChecks.every((c) => c.ok !== false) ? "ok" : "warn" },
                ]}
              />

              <Slot title={`${SLOT.visual}: רכיבים במודל`}>
                {uniqueObjects.length === 0 && <p className="text-[var(--gray-4)]">לשכבה אין רכיב במרחב.</p>}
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
                {selectedObj && (
                  <p className="border-r-2 border-[var(--color-ink)] pr-2">
                    נבחר: <strong>{selectedObj.label}</strong>
                    {selectedObj.underground && <span className="text-[var(--gray-4)]"> (מתחת לקרקע)</span>}
                  </p>
                )}
              </Slot>

              <Slot title={SLOT.question} extra={<Help term="questions" />}>
                {pair ? (
                  pairQuestion(layer, pair) ? <p className="font-bold">{pairQuestion(layer, pair)}</p> : <p className="text-[var(--gray-4)]">אין עדיין שאלה מנוסחת לצירוף הזה.</p>
                ) : (
                  (LAYER_QUESTIONS[layer] ?? []).map((x) => (
                    <div key={x.q} className="space-y-0.5 border-r-2 pr-2" style={{ borderColor: LAYER_COLOR[layer] }}>
                      <p className="font-bold">{x.q}</p>
                      <p className="text-[var(--gray-5)]"><span className="text-xs text-[var(--gray-4)]">תשובה מוצעת: </span><Rich text={x.a} /></p>
                    </div>
                  ))
                )}
              </Slot>

              <Slot title={`${SLOT.guidelines} (${layerChecks.length})`} extra={<Help term="guideline" />}>
                <Caption>לחיצה על הנחיה מבליטה במודל את הרכיבים שלה ומראה מה נמדד מול היעד.</Caption>
                {layerChecks.length === 0 && <p className="text-[var(--gray-4)]">אין הנחיה מנוסחת לשילוב הזה.</p>}
                {layerChecks.map((c) => {
                  const idea = IDEAS.find((i) => i.id === c.ideaId)!;
                  const other = idea.layers[0] === layer ? idea.layers[1] : idea.layers[0];
                  const on = rule === c.ideaId;
                  return (
                    <div key={c.ideaId} className={`shadow-sm transition ${on ? "bg-[var(--color-insight)]" : "bg-[var(--gray-1)] hover:bg-[var(--gray-2)]"}`}>
                      <button type="button" aria-pressed={on} onClick={() => { setRule(on ? null : c.ideaId); setObjId(null); }} className="block w-full space-y-1 p-2 text-right">
                        <span className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-xs text-[var(--gray-4)]"><LayerIcon id={other} size={14} />עם {domainName(other)}</span>
                          <Status c={c} />
                        </span>
                        <span className="block font-bold"><Rich text={idea.directive} /></span>
                      </button>
                      {on && (
                        <div className="space-y-1 px-2 pb-2 text-xs">
                          <p>במודל: <strong>{c.measured}</strong></p>
                          <p className="flex flex-wrap items-center gap-1 text-[var(--gray-5)]">יעד: <strong>{c.threshold}</strong> ({c.basis}) <Help term={c.basis === "מקור" ? "basisSource" : c.basis === "הנחה" ? "basisAssumption" : "nonSpatial"} /></p>
                          <p className="text-[var(--gray-5)]">למה: <Rich text={idea.rationale} /></p>
                          <p>לאימות בשטח: <Rich text={idea.verify} /></p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </Slot>

              <Slot title={SLOT.links}>
                {linksFor(layer, pair ?? undefined).map((l) => (
                  <p key={l.from + l.to} className="text-xs">
                    <strong>{domainName(l.from)}</strong> {l.kind === "ראשי" ? "משפיעה על" : "משפיעה בחזרה על"} <strong>{domainName(l.to)}</strong>: {l.label}.
                  </p>
                ))}
                {partners.length > 0 && (
                  <>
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
                  </>
                )}
              </Slot>

              <Slot title={SLOT.source}>
                <p className="text-xs text-[var(--gray-5)]"><strong>מידות ומרחקים:</strong> הנחה לכיול מול יועצים, אלא אם כתוב "מקור". <strong>הבדיקה:</strong> חישוב על הגיאומטריה של המודל, לא אישור הנדסי.</p>
              </Slot>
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

function Sep() {
  return <span className="mx-1 h-6 w-px bg-[var(--gray-3)]" aria-hidden="true" />;
}

// כפתור אייקון בלי רקע: הצורה נקראת מהקו, ההסבר מופיע בריחוף
function Icon({ label, hint, d, onClick, off = false, pressed, accent = false, fill = false }: { label: string; hint?: string; d: string; onClick: () => void; off?: boolean; pressed?: boolean; accent?: boolean; fill?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={off}
      onClick={onClick}
      className={`group relative flex h-8 w-8 items-center sm:h-9 sm:w-9 justify-center transition disabled:opacity-30 ${accent ? "text-[var(--color-burgundy)]" : pressed ? "text-[var(--color-ink)]" : "text-[var(--gray-4)] hover:text-[var(--color-ink)]"}`}
    >
      <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
      {pressed && <span className="absolute bottom-0.5 h-0.5 w-4 bg-[var(--color-ink)]" aria-hidden="true" />}
      <span className="pointer-events-none absolute bottom-11 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-[var(--color-ink)] px-2 py-1 text-xs text-[var(--color-paper)] group-hover:block">
        {label}
        {hint && <span className="block text-[11px] opacity-80">{hint}</span>}
      </span>
    </button>
  );
}
