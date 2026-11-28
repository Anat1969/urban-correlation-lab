import { BackButton } from "../components/Shell";

export function Placeholder({ title, phase }: { title: string; phase: string }) {
  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-[var(--color-gray)]">טרם התחיל. ייבנה ב{phase}. המסך ריק בכוונה, והסטטוס אמיתי.</p>
    </section>
  );
}
