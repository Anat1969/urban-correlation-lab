// רכיבי בסיס לעיצוב אחיד. כל רכיב מציין תפקיד אחד: כפתור פועל, שדה מקבל קלט, פלט מציג תוצאה.
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "quiet";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-[var(--color-burgundy)] text-white",
  secondary: "border border-[var(--color-ink)] text-[var(--color-ink)]",
  quiet: "text-[var(--color-ink)] underline underline-offset-4",
};

// כפתור: פועל. מובחן מטקסט בצורה (רקע או מסגרת) ובמצב פוקוס.
export function Button({ variant = "secondary", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type="button"
      {...rest}
      className={`px-4 py-2 text-sm font-medium disabled:opacity-40 ${VARIANT[variant]} ${className}`}
    />
  );
}

// שדה קלט: מקבל ערך מהמשתמש. יש לו תווית קבועה מעליו.
export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-[var(--color-gray)]">{hint}</p>}
    </div>
  );
}

// פלט: מציג תוצאה שחושבה. אין בו קלט, ולכן אין בו מסגרת אינטראקטיבית.
export function Output({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="border-r-2 border-[var(--color-line)] pr-3">
      <div className="text-xs text-[var(--color-gray)]">{label}</div>
      <div className="text-lg font-bold">{value}</div>
      {note && <div className="text-xs text-[var(--color-gray)]">{note}</div>}
    </div>
  );
}

// שאלה ותשובה: השאלה בכותרת מודגשת, התשובה בגוף רגיל עם סרגל צד.
export function QA({ question, answer }: { question: string; answer: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="font-medium">{question}</p>
      <div className="border-r-2 border-[var(--color-burgundy)] pr-3 text-sm">{answer}</div>
    </div>
  );
}
