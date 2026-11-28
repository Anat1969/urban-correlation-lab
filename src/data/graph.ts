// קשרים בין משפחות ידע. כל קשר הוא השערה עד לאימות. ללא ציון תועלת.
import type { Validity } from "./atlas";

export type Correlation = {
  id: string;
  from: string; // מזהה כרטיס ידע
  to: string;
  mechanism: string;
  expected: string;
  conditions: string;
  risk: string;
  classification: "מוכח" | "התאמה" | "ניסיוני" | "השערה";
  validity: Validity;
  idea: string;
  sectionRef: string; // הפניה לחתך במודל, לא חישוב
};

export const CORRELATIONS: Correlation[] = [
  {
    id: "C-1",
    from: "K-BS-01",
    to: "K-TR-01",
    mechanism: "מרתף מצמצם נפח קרקע, ולכן מגביל את השורשים והצמיחה של העץ.",
    expected: "צמיחה חלשה יותר לעצים שנטועים מעל המרתף.",
    conditions: "נדרש עומק קרקע מאומת מעל התקרה.",
    risk: "אם העומק קטן מדי, העץ עלול להיכשל ולדרוש החלפה.",
    classification: "השערה",
    validity: "השערה",
    idea: "שתילה באדניות מעל המרתף במקום שתילה ישירה.",
    sectionRef: "מרתף דמה ועץ 1 במעבדת השכבות",
  },
  {
    id: "C-2",
    from: "K-DR-01",
    to: "K-TR-01",
    mechanism: "אזור שטח חלחול ליד עץ עשוי להגדיל את הלחות הזמינה לשורשים.",
    expected: "תוספת לחות לשורשים בתנאי קרקע מתאימים.",
    conditions: "קרקע מחלחלת ומרחק בטוח ממבנים.",
    risk: "הצפה או חלחול לא מבוקר ליד יסודות.",
    classification: "ניסיוני",
    validity: "ניסיון",
    idea: "להפנות נגר מהמשטח אל גומות עצים במקום אל הרחוב.",
    sectionRef: "אגן נגר ועץ 2 במעבדת השכבות",
  },
];
