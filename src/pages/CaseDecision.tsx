import { useState } from "react";
import { BackButton } from "../components/Shell";
import { Button, Field, Output, QA } from "../components/ui";
import { CASE_1887 } from "../data/cases/naot-sapir-1887";
import full from "../data/cases/tik-1887.generated.json";
import { compareScenarios } from "../engine/case-compare";

// מסך החלטה לפי docs/07: המלצה אחת, חלופה, השלכות, מסמכים, ופעולה או דחייה מנומקת.
export function CaseDecision() {
  const [reason, setReason] = useState("");
  const [choice, setChoice] = useState<"none" | "approve" | "reject">("none");
  const [error, setError] = useState<string | null>(null);

  const [proposed, compliant] = compareScenarios(full.lots, full.parking!, CASE_1887.units.designBookletTotal, CASE_1887.units.planTotal);
  const gap = compliant.parkingRequired - proposed.parkingProposed;
  const shortfallNow = proposed.parkingRequired - proposed.parkingProposed;

  const act = (next: "approve" | "reject") => {
    if (next === "reject" && reason.trim().length < 5) {
      setError("דחייה דורשת נימוק של לפחות 5 תווים");
      return;
    }
    setError(null);
    setChoice(next);
  };

  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">החלטה: {CASE_1887.title}</h1>
      <p className="text-sm text-[var(--color-gray)]">
        הפעולות כאן לא נשמרות. אין עדיין מקום שמירה מאושר (שלב 06 חסום).
      </p>

      <div className="space-y-3 border border-[var(--color-line)] p-4">
        <QA
          question="מה ההמלצה?"
          answer={<>לבקש מהאדריכל טבלת יח"ד שתואמת את סך התוכנית ({CASE_1887.units.planTotal}), כלומר בלי התוספת של {CASE_1887.units.designBookletTotal - CASE_1887.units.planTotal} יח"ד.</>}
        />
        <QA
          question="מה המחיר?"
          answer={<>במוצע חסרות {shortfallNow} חניות לפי היחס המוצהר (הנחה, לא תקן). בתרחיש התואם ההפרש הוא {gap}, כלומר החניה מכוסה.</>}
        />
        <QA
          question="מה החלופה שלא נבחרה?"
          answer={<>המוצע כפי שנרשם: {proposed.units} יח"ד, {proposed.parkingRequired} חניות נדרשות מול {proposed.parkingProposed} מוצעות.</>}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Output label={'יח"ד בתרחיש התואם'} value={compliant.units.toLocaleString("he-IL")} />
        <Output label="חניות נדרשות (תואם)" value={compliant.parkingRequired.toLocaleString("he-IL")} note="יחס מוצהר, הנחה" />
        <Output label={'שטח מגורים (מ"ר)'} value={compliant.residentialAreaM2.toLocaleString("he-IL")} />
      </div>

      <div className="space-y-1 text-sm">
        <h2 className="font-medium">מסמכים</h2>
        <p>{CASE_1887.source}. נתונים מ-PLANS-GH בקומיט {CASE_1887.sourceRevision}.</p>
      </div>

      <div className="space-y-3 border-t border-[var(--color-line)] pt-4">
        <Field id="reason" label="נימוק (חובה לדחייה)" hint="לדחייה, כתבי מה לא מקובל. לאישור אפשר להשאיר ריק.">
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-[var(--color-line)] bg-transparent p-2 text-sm"
            rows={3}
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => act("approve")}>אשר את ההמלצה</Button>
          <Button variant="secondary" onClick={() => act("reject")}>דחה</Button>
        </div>
        {error && <p role="alert" className="text-sm text-[var(--color-burgundy)]">{error}</p>}
        {choice !== "none" && (
          <p className="text-sm" aria-live="polite">
            {choice === "approve" ? "סומן: אישור ההמלצה. לא נשמר." : `סומן: דחייה, נימוק: ${reason.trim()}. לא נשמר.`}
          </p>
        )}
      </div>
    </section>
  );
}
