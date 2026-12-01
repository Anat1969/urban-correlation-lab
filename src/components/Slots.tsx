import { Fragment, type ReactNode } from "react";
import type { Source, Verdict } from "../data/principles";

// סדר קבוע לכל פאנל באפליקציה, כדי שאותו דבר יימצא תמיד באותו מקום:
// 1 כותרת · 2 תובנה · 3 נתונים · 4 המחשה · 5 שאלה לתכנית · 6 הנחיות · 7 קשרים · 8 מקור ורמת ידע
export const SLOT = {
  figures: "נתונים",
  visual: "המחשה",
  question: "שאלה לתכנית",
  guidelines: "הנחיות",
  links: "קשרים",
  source: "מקור ורמת ידע",
} as const;

export function Slot({ title, extra, children }: { title: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-1.5 border-t border-[var(--gray-2)] pt-2.5">
      <h3 className="flex items-center gap-1 text-[11px] font-bold tracking-wide text-[var(--color-burgundy)]">
        {title}
        {extra}
      </h3>
      {children}
    </section>
  );
}

// נתונים: תווית קטנה מעל ערך בולט, באותו גריד בכל פאנל
export function KeyFigures({ items }: { items: { label: string; value: ReactNode; tone?: "ok" | "warn" }[] }) {
  return (
    <dl className="grid grid-cols-3 gap-1.5" aria-label="נתונים">
      {items.map((it) => (
        <div key={it.label} className="bg-[var(--gray-1)] px-2 py-1.5">
          <dt className="text-[11px] text-[var(--gray-4)]">{it.label}</dt>
          <dd className={`text-xl font-bold leading-tight ${it.tone === "ok" ? "text-[#1f5a2a]" : it.tone === "warn" ? "text-[#a3180f]" : ""}`}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// טקסט עם הבלטה: **מודגש**, ==מרקר==, ומספרים עם יחידות מודגשים אוטומטית
const NUM = /(\d+(?:\.\d+)?\s?(?:%|מ'|ס"מ|מטרים|מטר|שכבות|הנחיות|שניות)?)/g;
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|==[^=]+==)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("==")) return <span key={i} className="insight">{p.slice(2, -2)}</span>;
        const bits = p.split(NUM);
        return (
          <Fragment key={i}>
            {bits.map((b, j) => (j % 2 === 1 ? <strong key={j}>{b}</strong> : <Fragment key={j}>{b}</Fragment>))}
          </Fragment>
        );
      })}
    </>
  );
}

const VERDICT_STYLE: Record<Verdict, string> = {
  אומת: "bg-[#e3f1e4] text-[#1f5a2a]",
  "אומת חלקית": "bg-[#fff1c2] text-[#7a5600]",
  "לא נמצא": "bg-[#fbe3e1] text-[#a3180f]",
};

export function VerdictTag({ v }: { v: Verdict }) {
  return <span className={`shrink-0 px-1.5 text-[11px] font-bold ${VERDICT_STYLE[v]}`}>{v}</span>;
}

export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ul className="space-y-1.5">
      {sources.map((s) => (
        <li key={s.name} className="space-y-0.5 text-xs">
          <span className="flex items-start justify-between gap-2">
            {s.url ? (
              <a href={s.url} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                {s.name}
              </a>
            ) : (
              <span className="font-medium">{s.name}</span>
            )}
            <VerdictTag v={s.verdict} />
          </span>
          <span className="block text-[var(--gray-5)]">{s.note}</span>
        </li>
      ))}
    </ul>
  );
}
