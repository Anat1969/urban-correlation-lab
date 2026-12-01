import type { ReactNode } from "react";
import type { Route } from "../routes";
import { AppIcon } from "./LayerIcon";

// הדוגמאות (נאות ספיר, מודל 1887, החלטות) יצאו מהניווט: המיקוד הוא המודל האופטימלי.
const NAV: { route: Route; label: string }[] = [
  { route: "home", label: "המודל האופטימלי" },
  { route: "ideal", label: "הקשרים בין התשתיות" },
];

export function Shell({ route, children }: { route: Route; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] px-4 py-3 md:px-8">
        <a href="#/" className="flex items-center gap-2 text-lg font-bold text-[var(--color-burgundy)]">
          <AppIcon size={30} />
          תשתיות בקורלציה
        </a>
        <nav aria-label="ניווט ראשי" className="flex flex-wrap gap-2">
          {NAV.map((item) => (
            <a
              key={item.route}
              href={item.route === "home" ? "#/" : `#/${item.route}`}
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
      <main className={`mx-auto px-4 py-4 md:px-8 ${route === "home" || route === "ideal" ? "max-w-[1600px]" : "max-w-6xl"}`}>{children}</main>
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
