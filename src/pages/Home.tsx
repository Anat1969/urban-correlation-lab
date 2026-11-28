export function Home() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">מעבדת תשתיות בקורלציה</h1>
      <p className="text-[var(--color-gray)]">
        מערכת יועצת לתכנון רב-מערכתי. השלב הנוכחי: שלד ומסך בית, בלי מידע אמיתי.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <a href="#/projects" className="border border-[var(--color-line)] p-4 hover:border-[var(--color-burgundy)]">
          <h2 className="font-medium">פרויקטים</h2>
          <p className="text-sm text-[var(--color-gray)]">פרויקט דמה אחד</p>
        </a>
        <a href="#/knowledge" className="border border-[var(--color-line)] p-4 hover:border-[var(--color-burgundy)]">
          <h2 className="font-medium">ידע</h2>
          <p className="text-sm text-[var(--color-gray)]">אטלס זרע ושני קשרים</p>
        </a>
        <a href="#/decisions" className="border border-[var(--color-line)] p-4 hover:border-[var(--color-burgundy)]">
          <h2 className="font-medium">החלטות</h2>
          <p className="text-sm text-[var(--color-gray)]">חלופות ומדידה בדמה</p>
        </a>
      </div>
    </section>
  );
}
