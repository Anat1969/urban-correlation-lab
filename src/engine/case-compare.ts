// השוואת תרחישים לתיק תכנון. כל הנתונים מסווגים; ההנחות מוצהרות ומסומנות.
export type CaseLot = { lot: string; use: string; units: number | null; totalAreaM2: number | null };
export type CaseParking = { required: number; proposed: number; unitsAssumed: number };

export type Scenario = {
  id: "as-proposed" | "rule-compliant";
  label: string;
  units: number;
  residentialAreaM2: number;
  parkingRequired: number;
  parkingProposed: number;
  assumptions: string[];
};

// היחס בין חניה ליחידת דיור נגזר מהמקור: 1003 חניות ל-900 יח"ד. זו הנחת חישוב, לא תקן.
export function parkingPerUnit(p: CaseParking): number {
  return p.required / p.unitsAssumed;
}

export function compareScenarios(lots: CaseLot[], parking: CaseParking, proposedUnits: number, planUnits: number): Scenario[] {
  const residential = lots.filter((l) => l.use.includes("מגורים"));
  const area = residential.reduce((s, l) => s + (l.totalAreaM2 ?? 0), 0);
  const ratio = parkingPerUnit(parking);
  const asProposedRequired = Math.ceil(proposedUnits * ratio);
  return [
    {
      id: "as-proposed",
      label: "מוצע כפי שנרשם בחוברת העיצוב",
      units: proposedUnits,
      residentialAreaM2: area,
      parkingRequired: asProposedRequired,
      parkingProposed: parking.proposed,
      assumptions: [`חניות נדרשות = יח"ד × ${ratio.toFixed(3)} (נגזר מ-1003 ל-900). הנחת חישוב`],
    },
    {
      id: "rule-compliant",
      label: "תואם הוראות: יח\"ד לפי התוכנית",
      units: planUnits,
      residentialAreaM2: area,
      parkingRequired: Math.ceil(planUnits * ratio),
      parkingProposed: parking.proposed,
      assumptions: ["יח\"ד לפי סך התוכנית (900), ללא העברה מעבר ל-5% לפי הוראות טבלה 5"],
    },
  ];
}
