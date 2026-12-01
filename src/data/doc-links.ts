// כיווני השפעה מהמסמך "הקשרים שהאפליקציה עוד לא מכירה" (01.12.2026), המלצה 2:
// חץ ראשי (רציף) לכיוון ההשפעה העיקרי, וחץ הפוך (מקווקו) כשההשפעה חוזרת.
// כל מקור נבדק ברשת, ולכל אחד מעמד אימות.
import type { Source } from "./principles";

export type DocLink = {
  from: string;
  to: string;
  kind: "ראשי" | "הפוך";
  label: string;
  why: string;
  sources: Source[];
};

const PLAN_LAW: Source = {
  name: "סעיף 151 לחוק התכנון והבנייה; תקנות סטייה ניכרת מתכנית, 2002",
  verdict: "אומת חלקית",
  note: "המסמך ציין את סעיף 196א. במקורות שנמצאו, ההקלה וגבול הסטייה הניכרת מוסדרים בסעיף 151 ובתקנות 2002.",
  url: "https://www.tel-aviv.gov.il/Residents/Construction/Pages/BenefitGuide.aspx",
};
const UNVERIFIED = (name: string, note: string): Source => ({ name, verdict: "לא נמצא", note });

export const DOC_LINKS: DocLink[] = [
  {
    from: "plan",
    to: "arch",
    kind: "ראשי",
    label: "התכנית קובעת את מסגרת הבינוי",
    why: "קווי בניין, זכויות ושימושים בתכנית מגדירים את גבולות התכנון האדריכלי.",
    sources: [PLAN_LAW],
  },
  {
    from: "arch",
    to: "plan",
    kind: "הפוך",
    label: "הקלה, עד גבול סטייה ניכרת",
    why: "בפרויקט מסוים האדריכל יכול לבקש הקלה מהוראות הבינוי, כל עוד אינה סטייה ניכרת. ההשפעה חוזרת לתכנית.",
    sources: [PLAN_LAW],
  },
  {
    from: "prop",
    to: "lic",
    kind: "ראשי",
    label: "ייעוד ורישום הנכס קודמים להיתר",
    why: "נכס שרשום למגורים לא יקבל רישיון לשימוש אחר בלי שינוי ייעוד. תיק הנכס קודם לתיק ההיתר.",
    sources: [UNVERIFIED("פקודת מס מקרקעין ותקנות הרישום", "המסמך ציין אותן כמקור. לא נמצא בהן נוסח שקובע זאת.")],
  },
  {
    from: "lic",
    to: "prop",
    kind: "הפוך",
    label: "ההיתר משנה את ערך הנכס",
    why: "היתר בנייה או שימוש משנה את מה שמותר בנכס, ולכן את ערכו.",
    sources: [UNVERIFIED("המסמך, בלי מקור משפטי", "זה הכיוון שהאפליקציה הציגה. המסמך לא ציין לו מקור.")],
  },
  {
    from: "light",
    to: "fire",
    kind: "ראשי",
    label: "ציר הגישה לכבאות מואר",
    why: "תאורה חלשה בגינות, בחניונים ובמעברים מעכבת את צוותי הכיבוי.",
    sources: [UNVERIFIED("ת\"י 1217-2, תאורת חירום", "לא נבדק. הנתון במסמך (עיכוב של 20 עד 40 שניות) מופיע בלי מקור, ולכן לא הוכנס.")],
  },
];

export const linksFor = (a: string, b?: string) =>
  DOC_LINKS.filter((l) => (b ? (l.from === a && l.to === b) || (l.from === b && l.to === a) : l.from === a || l.to === a));

// שאלת הפרויקט לכל צירוף (המלצה 3). נקודת ההתחלה: טבלת השאלות במסמך, לפי צירופי שתי שכבות.
export const PAIR_QUESTIONS: { a: string; b: string; q: string }[] = [
  { a: "env", b: "edu", q: "האם מיקום מוסד החינוך נבדק לאיכות אוויר?" },
  { a: "prop", b: "lic", q: "האם ייעוד הנכס תואם את הרישיון המבוקש?" },
  { a: "arch", b: "plan", q: "האם האדריכל בחן הקלה, ומה גבול הסטייה הניכרת?" },
  { a: "drain", b: "land", q: "האם יש תיאום בין הניקוז לנוף בניהול הנגר?" },
  { a: "water", b: "sewer", q: "האם המים מתואמים עם הביוב במסדרון הקרקע?" },
  { a: "light", b: "fire", q: "האם ציר הגישה לכבאות מואר לכל אורכו?" },
];

export const pairQuestion = (a: string, b: string) =>
  PAIR_QUESTIONS.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))?.q;
