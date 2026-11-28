import { useMemo } from "react";
import { RealSiteScene } from "../scene/RealSiteScene";
import { buildModel1887View } from "../data/cases/model1887-view";

// דף הכניסה: החזון, והמודל הקבוע של נאות ספיר על המסך מהרגע הראשון.
export function Home() {
  const model = useMemo(() => buildModel1887View().model, []);
  return (
    <section className="space-y-10">
      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div className="space-y-4">
          <p className="text-sm text-[var(--gray-4)]">מערכת יועצת לתכנון רב-תשתיתי</p>
          <h1 className="text-4xl font-bold leading-tight">תשתיות שעובדות יחד</h1>
          <p className="text-lg">
            <span className="insight">כל תשתית נותנת מענה לתשתית אחרת.</span> המטרה: לראות את החיבורים בין השכבות, ולהציע תכנון שמשרת כל מערכת לפי צרכיה.
          </p>
          <p className="text-sm text-[var(--gray-4)]">
            מה יש כאן: מודל תלת-ממדי אמיתי של נאות ספיר, מצב אידיאלי של 16 התשתיות, ורעיונות תכנוניים בין השכבות. הכל מסומן: עובדה, הנחה, או הצעה לא מאומתת.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href="#/model1887" className="bg-[var(--color-burgundy)] px-5 py-3 text-sm font-medium text-white">פתחו את המודל</a>
            <a href="#/ideal" className="border border-[var(--color-ink)] px-5 py-3 text-sm font-medium">מצב אידיאלי של התשתיות</a>
          </div>
        </div>
        <div>
          <RealSiteScene
            model={model}
            layers={{ buildings: true, trees: true, hydrants: true, lamps: true, fire: true, conflictsOnly: false }}
            shadow={null}
          />
          <p className="mt-2 text-xs text-[var(--gray-4)]">נאות ספיר, תיק 1887. גיאומטריה מ-PLANS-GH. גוררו כדי לסובב.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <a href="#/ideal" className="border border-[var(--gray-2)] p-4 hover:border-[var(--color-burgundy)]"><div className="font-medium">תשתיות</div><p className="text-sm text-[var(--gray-4)]">איך כל תשתית תורמת לאחרת</p></a>
        <a href="#/case" className="border border-[var(--gray-2)] p-4 hover:border-[var(--color-burgundy)]"><div className="font-medium">נאות ספיר</div><p className="text-sm text-[var(--gray-4)]">תיק אמיתי: הוראות, השוואת תרחישים, ממצאים</p></a>
        <a href="#/decisions" className="border border-[var(--gray-2)] p-4 hover:border-[var(--color-burgundy)]"><div className="font-medium">החלטות</div><p className="text-sm text-[var(--gray-4)]">המלצה, חלופה, ונימוק לאישור או דחייה</p></a>
      </div>
    </section>
  );
}
