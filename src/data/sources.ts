// רישום המקורות המחוברים לפרויקט. כל פריט מצביע על ריפו או מערכת חיצונית, ומה נעשה בו.
// "קריאה" = נקרא ונאמת מבנה. "הופנה" = קישור בלבד, לא נטען לתוך הנתונים.
export type ConnectedSource = {
  id: string;
  title: string;
  repo: string;
  commit: string;
  liveUrl: string | null;
  usage: "נטען לנתונים" | "הופנה" | "לא נבדק";
  note: string;
};

export const CONNECTED_SOURCES: ConnectedSource[] = [
  { id: "chok", title: "חוקי התנהגות (מאגר 47 חוקים)", repo: "Anat1969/ChokTarbut-GH", commit: "dfc3164", liveUrl: "https://chok-tarbut.vercel.app", usage: "נטען לנתונים", note: "יובא ל-src/data/external. הדרגות והקשרים הם טענות המקור." },
  { id: "ogdan", title: "אוגדן הנחיות להיתר, אשדוד", repo: "Anat1969/Ogdan-GH", commit: "7b52da0", liveUrl: "https://ogdan-gh.vercel.app", usage: "הופנה", note: "81 דרישות ב-9 פרקים. טרם יובא." },
  { id: "takanot", title: "תוספת שנייה לתקנות התכנון והבנייה", repo: "Anat1969/takanot-merhav--GH", commit: "fec6518", liveUrl: "https://takanot-merhav-gh.vercel.app", usage: "הופנה", note: "מדריך תלת-ממדי לתקנות. טרם יובא." },
  { id: "hanchayit", title: "הנחיות מרחביות אשדוד, מהדורה 18", repo: "Anat1969/Hanchayit-GH", commit: "112ad23", liveUrl: "https://hanchayit-gh.vercel.app", usage: "הופנה", note: "נוסח עם מודל תלת-ממדי. טרם יובא." },
  { id: "programa", title: "פרוגרמות (תקני מחשבון)", repo: "Anat1969/Programa-GH", commit: "d1cf5bc", liveUrl: null, usage: "לא נבדק", note: "מכיל תקני פרוגרמה לפי עיר. README ריק, לא נבדק לעומק." },
  { id: "plans", title: "PLANS-GH (תוכניות בינוי)", repo: "Anat1969/PLANS-GH", commit: "06f11db", liveUrl: null, usage: "נטען לנתונים", note: "נאות ספיר (1887) הועתק משם. נתוני התכנון גם ב-Supabase." },
  { id: "supabase", title: "Supabase ASHDODMAP, schema urban_correlation", repo: "Supabase cbhexpybdggwzyakgagd", commit: "migration urban_correlation_event_queue", liveUrl: null, usage: "הופנה", note: "טבלאות תור האירועים נוצרו. הטבלאות של אפליקציות אחרות לא שונו." },
];
