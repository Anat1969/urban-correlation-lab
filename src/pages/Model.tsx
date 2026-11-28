import { useCallback, useMemo, useState } from "react";
import { BackButton } from "../components/Shell";
import { SiteScene, type CameraPreset, type ViewState } from "../scene/SiteScene";
import { LAYERS, SITE_OBJECTS, type LayerId } from "../data/synthetic-site";

const ALL_ON = Object.fromEntries(LAYERS.map((l) => [l.id, true])) as Record<LayerId, boolean>;

export function Model() {
  const [visible, setVisible] = useState<Record<LayerId, boolean>>(ALL_ON);
  const [opacity, setOpacity] = useState(0.9);
  const [sectionY, setSectionY] = useState<number | null>(null);
  const [exploded, setExploded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [compare, setCompare] = useState(false);

  const onSelect = useCallback((id: string | null) => setSelectedId(id), []);
  const onError = useCallback((msg: string) => setError(msg), []);

  const view: ViewState = useMemo(
    () => ({ visible, opacity, sectionY, exploded, selectedId }),
    [visible, opacity, sectionY, exploded, selectedId],
  );

  const selected = SITE_OBJECTS.find((o) => o.id === selectedId);

  return (
    <section className="space-y-6">
      <BackButton />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold">מעבדת שכבות</h1>
        <span className="text-sm text-[var(--color-gray)]">מודל סינתטי לתצוגה בלבד. אין בו חישוב או סימולציה.</span>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
        השוואת מצלמות: מבט איזומטרי לצד מבט על. אותו מצב שכבות, חתך ובחירה
      </label>
      {error ? (
        <p role="alert" className="border border-[var(--color-burgundy)] p-4 text-sm">{error}</p>
      ) : compare ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SiteScene view={view} preset={"iso" as CameraPreset} onSelect={onSelect} onError={onError} />
          <SiteScene view={view} preset={"top" as CameraPreset} onSelect={onSelect} onError={onError} />
        </div>
      ) : (
        <SiteScene view={view} onSelect={onSelect} onError={onError} />
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <fieldset className="space-y-2">
          <legend className="mb-2 font-medium">שכבות</legend>
          {LAYERS.map((l) => (
            <label key={l.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={visible[l.id]}
                onChange={(e) => setVisible({ ...visible, [l.id]: e.target.checked })}
              />
              <span className="inline-block h-3 w-3" style={{ background: l.color }} aria-hidden="true" />
              {l.label}
            </label>
          ))}
          <div className="flex gap-2 pt-2">
            <button className="border border-[var(--color-line)] px-3 py-1 text-sm" onClick={() => setVisible(ALL_ON)}>
              הצג הכול
            </button>
            <button
              className="border border-[var(--color-line)] px-3 py-1 text-sm"
              onClick={() => setVisible(Object.fromEntries(LAYERS.map((l) => [l.id, l.id === "basement"])) as Record<LayerId, boolean>)}
            >
              מרתף בלבד
            </button>
          </div>
        </fieldset>

        <div className="space-y-4 text-sm">
          <label className="block">
            שקיפות: {Math.round(opacity * 100)}%
            <input type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block">
            חתך אופקי (גובה במטרים): {sectionY === null ? "כבוי" : sectionY}
            <input
              type="range"
              min={-4}
              max={14}
              step={0.5}
              value={sectionY ?? 14}
              onChange={(e) => setSectionY(Number(e.target.value))}
              className="w-full"
              aria-label="גובה חתך"
            />
          </label>
          <button className="border border-[var(--color-line)] px-3 py-1" onClick={() => setSectionY(null)}>
            בטל חתך
          </button>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={exploded} onChange={(e) => setExploded(e.target.checked)} />
            תצוגה מפורקת (הזזה תצוגתית בלבד, לא מיקום אמיתי ואסור למדוד בה)
          </label>
          <div className="border border-[var(--color-line)] p-3">
            <h2 className="font-medium">בחירה</h2>
            {selected ? (
              <p>
                {selected.label}, שכבה: {LAYERS.find((l) => l.id === selected.layer)?.label}
              </p>
            ) : (
              <p className="text-[var(--color-gray)]">לחצו על אובייקט בתצוגה</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
