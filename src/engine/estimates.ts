// אומדנים בלבד. מקדמי הנגר הם הנחות לתצוגה, לא ערכים תקניים מאומתים.
// התוצאה מסומנת כ"אומדן" בכל מסך, ואינה מיועדת לאישור הנדסי.

export type Surface = { id: string; areaM2: number; runoffCoefficient: number; assumed: true };

export type RunoffEstimate = {
  totalM3: number;
  byInput: { id: string; volumeM3: number }[];
  label: "אומדן";
};

// נפח נגר לאירוע גשם בודד: שטח × גובה גשם × מקדם נגר. לא מחליף מודל הידרולוגי.
export function runoffEstimate(surfaces: Surface[], rainfallMm: number): RunoffEstimate {
  if (rainfallMm < 0) throw new Error("גובה גשם שלילי אינו תקין");
  const byInput = surfaces.map((s) => ({
    id: s.id,
    volumeM3: (s.areaM2 * (rainfallMm / 1000) * s.runoffCoefficient),
  }));
  const totalM3 = byInput.reduce((sum, r) => sum + r.volumeM3, 0);
  return { totalM3: Math.round(totalM3 * 10) / 10, byInput, label: "אומדן" };
}
