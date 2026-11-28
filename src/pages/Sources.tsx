import { useEffect, useState } from "react";
import { BackButton } from "../components/Shell";
import { fixtureAdapter, liveAdapter } from "../adapters/fixture-adapter";
import type { SourceResult } from "../adapters/contract";

export function Sources() {
  const [fixture, setFixture] = useState<SourceResult | null>(null);
  const [live, setLive] = useState<SourceResult | null>(null);
  useEffect(() => {
    fixtureAdapter.fetchRecords("DEMO-001").then(setFixture);
    liveAdapter.fetchRecords("DEMO-001").then(setLive);
  }, []);
  return (
    <section className="space-y-6">
      <BackButton />
      <h1 className="text-2xl font-bold">מקורות</h1>
      <p className="text-sm text-[var(--color-gray)]">קריאה בלבד. מקור חי חסום עד לאישור גישה, ולכן לא מוצגים בו נתונים.</p>
      {[{ name: "fixture (דמה)", r: fixture }, { name: "מקור חי", r: live }].map((row) => (
        <div key={row.name} className="border border-[var(--color-line)] p-4 text-sm">
          <h2 className="font-medium">{row.name}</h2>
          {row.r === null ? (
            <p>בודק...</p>
          ) : row.r.ok ? (
            <p>
              הצלחה: {row.r.records.length} רשומות. מצב: {row.r.provenance.mode}. גרסה: {row.r.provenance.sourceVersion}
            </p>
          ) : (
            <p>{row.r.reason}</p>
          )}
        </div>
      ))}
    </section>
  );
}
