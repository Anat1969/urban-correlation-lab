import type { ReactNode } from "react";
import type { Route } from "../routes";

const NAV: { route: Route; label: string }[] = [
  { route: "projects", label: "פרויקטים" },
  { route: "model", label: "מודל" },
  { route: "knowledge", label: "ידע" },
  { route: "analysis", label: "חלופות" },
  { route: "sources", label: "מקורות" },
  { route: "case", label: "נאות ספיר" },
  { route: "decisions", label: "החלטות" },
];

export function Shell({ route, children }: { route: Route; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] px-4 py-3 md:px-8">
        <a href="#/" className="text-lg font-bold text-[var(--color-burgundy)]">
          תשתיות בקורלציה
        </a>
        <nav aria-label="ניווט ראשי" className="flex flex-wrap gap-2">
          {NAV.map((item) => (
            <a
              key={item.route}
              href={`#/${item.route}`}
              aria-current={route === item.route ? "page" : undefined}
              className={`px-3 py-2 text-sm ${
                route === item.route
                  ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                  : "text-[var(--color-ink)] hover:underline"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">{children}</main>
    </div>
  );
}

export function BackButton() {
  return (
    <a
      href="#/"
      className="inline-block bg-[var(--color-back)] px-4 py-2 text-sm font-medium text-black"
    >
      חזרה לבית
    </a>
  );
}
