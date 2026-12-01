import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { GLOSSARY, type Term } from "../data/glossary";

// סימן שאלה: לחיצה, ריחוף או מקלדת פותחים הסבר קצר. יציאה מהסימן, Escape או לחיצה בחוץ סוגרים.
export function Help({ term, children, label }: { term?: Term; children?: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  const entry = term ? GLOSSARY[term] : null;
  const title = label ?? entry?.title ?? "הסבר";

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex align-middle" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={`הסבר: ${title}`}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={(e) => {
          // לחיצה תמיד פותחת: בנגיעה, הריחוף והלחיצה מגיעים יחד, והחלפה הייתה סוגרת מיד
          e.stopPropagation();
          setOpen(true);
        }}
        className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--gray-2)] text-[11px] font-bold text-[var(--gray-5)] hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)]"
      >
        ?
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute right-0 top-6 z-50 block w-64 max-w-[80vw] space-y-1 bg-[var(--color-ink)] p-3 text-right text-xs font-normal leading-relaxed text-[var(--color-paper)] shadow-lg"
        >
          <span className="block font-bold">{title}</span>
          {entry && <span className="block">{entry.text}</span>}
          {children && <span className="block">{children}</span>}
        </span>
      )}
    </span>
  );
}
