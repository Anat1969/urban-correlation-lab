// תשתיות ותחומים לפי docs/02-knowledge.md (טבלת "שאלות ליבה"). זרע מחקר, לא תקנים.
// "שאלות לבדיקה" הן שאלות שצריך לבדוק, לא כללי אצבע. כללי אצבע מאומתים לא נכתבו עדיין.
export type Domain = {
  id: string;
  name: string;
  checks: string[]; // שאלות לבדיקה מהמסמך
  declares: string[]; // ממשקים כפי שהוצהרו במסמך
};

export const DOMAINS: Domain[] = [
  { id: "arch", name: "אדריכלות", checks: ["מסה", "מפלסים", "כניסות", "חזיתות ותפקוד"], declares: ["רחוב", "נגישות", "אש", "שירות"] },
  { id: "land", name: "נוף", checks: ["בתי גידול", "אור", "מים", "צל", "תחזוקה"], declares: ["נגר", "מרתף", "צנרת", "חניה"] },
  { id: "roads", name: "דרכים וחניה", checks: ["היררכיה", "גאומטריה", "שדה ראייה", "מעטפת תמרון"], declares: ["אשפה", "כבאות", "הולכי רגל"] },
  { id: "sanit", name: "תברואה", checks: ["זרם פסולת", "אצירה", "נשיאה", "פינוי ותברואה"], declares: ["חזית", "רכב שירות", "ריחות"] },
  { id: "drain", name: "ניקוז ונגר", checks: ["אגן היקוות", "כבידה", "ספיקה", "השהיה", "חלחול"], declares: ["מפלסים", "קרקע", "עצים", "חניה"] },
  { id: "water", name: "מים", checks: ["לחץ", "ספיקה", "חיבור למד המים העירוני", "גישה"], declares: ["כבאות", "תוואי", "תחזוקה", "הפרדות"] },
  { id: "sewer", name: "ביוב", checks: ["זרימה", "רומים", "שוחות", "חיבור לרשת"], declares: ["מים", "שורשים", "מבנה", "תנועה"] },
  { id: "fire", name: "כבאות", checks: ["גישה", "פריסה", "מרחב תפעולי", "אספקת מים"], declares: ["נוף", "תנועה", "חניה", "חזית"] },
  { id: "env", name: "סביבה", checks: ["זיהום", "רוח", "רעש", "חום", "קרקע ופסולת"], declares: ["שימושים רגישים", "נוף", "תנועה"] },
  { id: "plan", name: "תכנון עירוני", checks: ["שימושים", "זכויות", "קווי בניין", "רציפות"], declares: ["כל השכבות"] },
  { id: "lic", name: "רישוי", checks: ["עקיבות להוראות ולהחלטות", "תנאים"], declares: ["סטטוטוריקה", "יועצים"] },
  { id: "prop", name: "נכסים", checks: ["בעלות", "זיקות", "הפקעות", "אחריות תחזוקה"], declares: ["תשתיות", "שטחים ציבוריים"] },
  { id: "edu", name: "חינוך ורווחה", checks: ["צרכי אוכלוסייה", "קיבולת", "בטיחות ונגישות"], declares: ["הליכה", "צל", "שטחי ציבור"] },
  { id: "light", name: "תאורה", checks: ["איכות אור", "סנוור", "בטיחות ואקולוגיה"], declares: ["עצים", "חזית", "תנועה"] },
  { id: "power", name: "חשמל/תקשורת", checks: ["תוואי", "שירות", "גישה ואמינות"], declares: ["עצים", "קרקע", "מים"] },
  { id: "maint", name: "תחזוקה", checks: ["נגישות למערכות", "החלפה", "מחזור חיים"], declares: ["כל השכבות"] },
];

// כינויים: ממשק שמוצהר בשם אחר ממופה לתחום. שאר הממשקים נשארים צמתים חיצוניים.
const ALIASES: Record<string, string> = {
  "נגר": "drain",
  "אש": "fire",
  "כבאות": "fire",
  "תנועה": "roads",
  "אשפה": "sanit",
  "חניה": "roads",
  "מפלסים": "drain",
  "קרקע": "land",
  "עצים": "land",
  "מים": "water",
  "תאורה": "light",
  "חשמל/תקשורת": "power",
  "ביוב": "sewer",
  "חזית": "arch",
  "נוף": "land",
  "מרתף": "land",
  "צל": "land",
  "צנרת": "water",
};

export function resolve(name: string): string | null {
  if (DOMAINS.some((d) => d.name === name)) return DOMAINS.find((d) => d.name === name)!.id;
  return ALIASES[name] ?? null;
}

export type Edge = { a: string; b: string; declaredBy: "שניהם" | "אחד"; }; // a<b לפי מזהה

// קשר בין שני תחומים. "שניהם" = שני התחומים מצהירים עליו. "אחד" = רק אחד מצהיר (הצהרה חד-צדדית).
export function buildEdges(): Edge[] {
  const claims = new Map<string, Set<string>>();
  for (const d of DOMAINS) {
    for (const decl of d.declares) {
      const target = resolve(decl);
      if (!target || target === d.id) continue;
      const key = [d.id, target].sort().join("|");
      if (!claims.has(key)) claims.set(key, new Set());
      claims.get(key)!.add(d.id);
    }
  }
  return [...claims.entries()].map(([key, who]) => {
    const [a, b] = key.split("|");
    return { a, b, declaredBy: who.size === 2 ? "שניהם" : "אחד" } as Edge;
  });
}

export function domainName(id: string): string {
  return DOMAINS.find((d) => d.id === id)?.name ?? id;
}

// שלשות: כל שלשה של תחומים שכל שלושת הקשרים ביניהם מוצהרים.
export function triangles(edges: Edge[]): [string, string, string][] {
  const adj = new Map<string, Set<string>>();
  for (const e of edges) {
    if (!adj.has(e.a)) adj.set(e.a, new Set());
    if (!adj.has(e.b)) adj.set(e.b, new Set());
    adj.get(e.a)!.add(e.b);
    adj.get(e.b)!.add(e.a);
  }
  const ids = [...adj.keys()].sort();
  const out: [string, string, string][] = [];
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++)
      for (let k = j + 1; k < ids.length; k++) {
        const [a, b, c] = [ids[i], ids[j], ids[k]];
        if (adj.get(a)!.has(b) && adj.get(b)!.has(c) && adj.get(a)!.has(c)) out.push([a, b, c]);
      }
  return out;
}

// סיפור: תיאור תבניתי בלבד, מבוסס על ההצהרה במסמך. לא מוכיח תועלת.
export function narrate(ids: string[], edges: Edge[]): string {
  const names = ids.map(domainName);
  const pairs = edges.filter((e) => ids.includes(e.a) && ids.includes(e.b));
  if (ids.length === 2) {
    const e = pairs[0];
    return e
      ? `${names[0]} ו${names[1]} מצהירות על ממשק משותף (${e.declaredBy === "שניהם" ? "הדדי" : "חד-צדדי"}). מה שאפשר לבדוק: השפעה הדדית, לא תועלת מוכחת.`
      : `${names[0]} ו${names[1]} לא מצהירות על ממשק במסמך.`;
  }
  return `${names.join(", ")}: ${pairs.length} מתוך 3 הקשרים מוצהרים. השרשרת הזו היא השערה לבדיקה, לא תוצאה מחושבת.`;
}
