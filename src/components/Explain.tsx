import type { ReactNode } from "react";

// כל מסך מסביר את עצמו: מה רואים, מה עושים, ומה לומדים. שלוש שורות קצרות בראש המסך.
export function Intro({ see, doIt, learn }: { see: ReactNode; doIt: ReactNode; learn: ReactNode }) {
  const row = (label: string, body: ReactNode) => (
    <div className="flex gap-2">
      <span className="w-20 shrink-0 font-bold text-[var(--color-burgundy)]">{label}</span>
      <span>{body}</span>
    </div>
  );
  return (
    <div className="grid gap-1 bg-[var(--gray-1)] px-4 py-3 text-sm md:grid-cols-3 md:gap-4" aria-label="הסבר המסך">
      {row("מה רואים", see)}
      {row("מה עושים", doIt)}
      {row("מה לומדים", learn)}
    </div>
  );
}

// משפט קצר לפני קבוצת כפתורים: מה יקרה בלחיצה.
export function Caption({ children }: { children: ReactNode }) {
  return <p className="text-xs text-[var(--gray-4)]">{children}</p>;
}
