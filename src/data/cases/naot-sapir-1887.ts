// תיק אמיתי: נאות ספיר, תיק 1887 (תב"ע תמל/2024). הועתק מ-PLANS-GH בקומיט 06f11db:
// data/siteplan/1887.json, layers/1887/source.json. הנתונים כפי שנרשמו שם, לא נבדקו מחדש מול ה-PDF.
// סיווג: "עובדה" = כתוב במקור. "פרשנות" = הערכה של מי שרשם. "הנחה" = הנחה למיפוי.

export type Classification = "עובדה" | "פרשנות" | "הנחה";
export type FindingStatus = "no" | "na";

export type CaseBuilding = { id: string; lot: number; floors: number; ground: number; roof: number | null; classification: Classification };

export const CASE_1887 = {
  tik: "1887",
  title: "מתחם הרצל - נאות ספיר",
  plan: "תמל/2024",
  source: "4215-J-1 (מסמך עיצוב 05.10.2026, עמ' 11)",
  sourceRevision: "PLANS-GH@06f11db",
  calibration: { within05: 0.94, within1: 0.98, note: "דיוק עיגון תמונה לתב\"ע, לפי הריפו המקורי" },
  siteAreaM2: 20230,
  buildings: [
    { id: "A", lot: 1, floors: 31, ground: 23.0, roof: 126.45, classification: "עובדה" },
    { id: "B", lot: 2, floors: 31, ground: 24.0, roof: 127.45, classification: "הנחה" },
    { id: "C", lot: 3, floors: 31, ground: 24.6, roof: null, classification: "עובדה" },
    { id: "D", lot: 4, floors: 31, ground: 24.6, roof: null, classification: "עובדה" },
    { id: "E", lot: 5, floors: 10, ground: 0, roof: null, classification: "עובדה" },
    { id: "F", lot: 6, floors: 10, ground: 0, roof: null, classification: "עובדה" },
    { id: "ציבור", lot: 7, floors: 6, ground: 0, roof: null, classification: "עובדה" },
  ] as CaseBuilding[],
  counts: { buildings: 7, yards: 6, treesSurveyed: 92, buildingAreaM2: 6831 },
  units: {
    planTotal: 900,
    designBookletTotal: 926,
    byLot: [
      { lot: 2, table5: 224, booklet: 245 },
      { lot: 5, table5: 50, booklet: 55 },
    ],
  },
  parking: { required: 1003, proposed: 1003, privateSpaces: 993, disabled: 10, bicycle: 931, unitsAssumed: 900 },
  findings: [
    {
      id: "F-1",
      title: "מספר יחידות הדיור במגרשים 2 ו-5",
      detail: "בחוברת העיצוב: מגרש 2 245 מול 224 בטבלה 5, מגרש 5 55 מול 50. סך הכול 926 מול 900.",
      status: "no" as FindingStatus,
      classification: "עובדה" as Classification,
      requested: "לבקש מהאדריכל טבלת יח\"ד לפי מגרש שעומדת בהוראות העברה של עד 5%",
    },
    {
      id: "F-2",
      title: "מאזן החניה מחושב ל-900 יח\"ד",
      detail: "1,003 חניות נדרשות ומוצעות לפי 900 יח\"ד. בחוברת העיצוב 926 יח\"ד.",
      status: "na" as FindingStatus,
      classification: "עובדה" as Classification,
      requested: "אם מספר הדירות יעלה, יש לחשב מחדש את מאזן החניה",
    },
  ],
  openQuestions: [
    "קומות: 31 במצגת מול 30 בטבלה 5 במגדל A. במקור נרשם שיש קומה טכנית, כלומר לא חריגה. זו פרשנות לבירור.",
    "מרחק בין מגדלים C ו-D: כ-22.6 מ' מול 18 נדרש. במקור לא נרשם סטטוס אימות.",
  ],
};
