// המודל האופטימלי: אידיאל תיאורטי לפי טיפולוגיה (docs/01, מצב IDEAL), בלי אתר ספציפי.
// טיפולוגיה: בניין מגורים, חצר, חזית ורחוב מקומי. כל רכיב ממוקם לפי ההנחיות ב-ideas.ts.
// מטרים. ציר x לאורך הרחוב, ציר z מהבניין (שלילי, צפון) אל הרחוב (חיובי, דרום), ציר y גובה.
// המידות הן הנחה סכמטית לכיול מול מומחים, לא תקן.

export type Shape =
  | { kind: "box"; x: number; z: number; w: number; d: number; y: number; h: number }
  | { kind: "tree"; x: number; z: number; r: number }
  | { kind: "pole"; x: number; z: number; h: number }
  | { kind: "pipe"; z: number; y: number; r: number; x0: number; x1: number }
  | { kind: "pipeZ"; x: number; y: number; r: number; z0: number; z1: number }
  | { kind: "lid"; x: number; z: number; r: number }
  | { kind: "line"; z: number; x0: number; x1: number };

export type OptimalObject = { id: string; layer: string; label: string; shape: Shape; underground?: boolean };

// רצועות החתך (z): ערכים אלה משמשים גם את הבדיקות.
export const BANDS = {
  buildingFront: -8,
  propertyLine: -3,
  sidewalk: [-3, 3.5] as [number, number],
  treeStrip: 2.3,
  parking: [3.5, 6] as [number, number],
  roadway: [6, 13] as [number, number],
  farSidewalk: [13, 16] as [number, number],
  length: [-38, 38] as [number, number],
};

export const ENTRANCE = { x: 0, z: -8 };
export const CROSSWALK_X = -35;
export const FIRE_PAD = { x: 0, z: 7, w: 12, d: 7 };
export const PICKUP_BAY = { x: 19, z: 4.75, w: 6, d: 2.5 };

const TREE_X = [-28, -20, -12, 12, 20, 28, 36];
const LAMP_X = [-24, -16, -8, 8, 16, 24, 32];
const TREE_R = 3;

const objs: OptimalObject[] = [];
const add = (o: OptimalObject) => objs.push(o);

// אדריכלות: מסת הבניין, כניסה ראשית לרחוב, מועדון שנפתח לחצר
add({ id: "bld", layer: "arch", label: "בניין מגורים, 6 קומות", shape: { kind: "box", x: 0, z: -15, w: 32, d: 14, y: 0, h: 18 } });
add({ id: "entrance", layer: "arch", label: "כניסה ראשית, פונה לרחוב", shape: { kind: "box", x: ENTRANCE.x, z: ENTRANCE.z + 0.6, w: 4, d: 1.4, y: 0, h: 3.4 } });
add({ id: "club", layer: "arch", label: "מועדון דיירים, נפתח לחצר", shape: { kind: "box", x: -15.4, z: -15, w: 1.4, d: 6, y: 0, h: 3.6 } });
add({ id: "shadeCanopy", layer: "arch", label: "קירוי צל מעל המדרכה מול הרחבה, במקום עצים", shape: { kind: "box", x: 0, z: 1.1, w: 12, d: 2.4, y: 3.2, h: 0.15 } });
add({ id: "pergola", layer: "arch", label: "פרגולה בשטח שטוף שמש", shape: { kind: "box", x: -13, z: -5.5, w: 4, d: 3, y: 2.8, h: 0.25 } });

// נוף: עצי רחוב ברצועה אחת, עץ בגינה, חצר
for (const x of TREE_X) add({ id: `tree${x}`, layer: "land", label: "עץ רחוב, חופה 6 מ'", shape: { kind: "tree", x, z: BANDS.treeStrip, r: TREE_R } });
add({ id: "treeGarden", layer: "land", label: "עץ בגינה הקדמית", shape: { kind: "tree", x: 9, z: -6, r: TREE_R } });
add({ id: "court", layer: "land", label: "חצר פנימית מגוננת", shape: { kind: "box", x: -26, z: -15, w: 20, d: 14, y: 0, h: 0.05 } });
for (const x of [-25, -15]) add({ id: `treeCourt${x}`, layer: "land", label: "עץ בחצר", shape: { kind: "tree", x: x - 10, z: -10, r: 2.5 } });

// דרכים: מסעה, נתיב חניה, מדרכות ומעבר חציה
add({ id: "roadway", layer: "roads", label: "מסעה דו-סטרית, 7 מ'", shape: { kind: "box", x: 0, z: 9.5, w: 76, d: 7, y: 0, h: 0.04 } });
add({ id: "parking", layer: "roads", label: "נתיב חניה", shape: { kind: "box", x: 0, z: 4.75, w: 76, d: 2.5, y: 0, h: 0.035 } });
add({ id: "sidewalk", layer: "roads", label: "מדרכה, 6.5 מ'", shape: { kind: "box", x: 0, z: 0.25, w: 76, d: 6.5, y: 0, h: 0.12 } });
add({ id: "farSidewalk", layer: "roads", label: "מדרכה נגדית", shape: { kind: "box", x: 0, z: 14.5, w: 76, d: 3, y: 0, h: 0.12 } });
add({ id: "crosswalk", layer: "roads", label: "מעבר חציה, שדה ראייה פנוי", shape: { kind: "box", x: CROSSWALK_X, z: 9.5, w: 3, d: 7, y: 0.05, h: 0.03 } });

// תברואה: חדר אשפה בקצה הבניין, מפרץ פינוי
add({ id: "waste", layer: "sanit", label: "חדר אשפה, רחוק מהכניסה", shape: { kind: "box", x: 14.5, z: -9.5, w: 3, d: 3, y: 0, h: 3 } });
add({ id: "pickup", layer: "sanit", label: "מפרץ פינוי מחוץ לנתיב", shape: { kind: "box", x: PICKUP_BAY.x, z: PICKUP_BAY.z, w: PICKUP_BAY.w, d: PICKUP_BAY.d, y: 0.04, h: 0.03 } });

// ניקוז: ערוגת חלחול נמוכה, קולטנים לאורך אבן השפה, קו ניקוז
add({ id: "swale", layer: "drain", label: "ערוגת חלחול נמוכה ב-40 ס\"מ", shape: { kind: "box", x: -1, z: -5.5, w: 12, d: 2.4, y: -0.4, h: 0.4 } });
for (const x of [-30, -15, 15, 30]) add({ id: `inlet${x}`, layer: "drain", label: "קולטן נגר באבן השפה", shape: { kind: "lid", x, z: 6.2, r: 0.5 } });
add({ id: "drainPipe", layer: "drain", label: "קו ניקוז, עומק 1.6 מ'", underground: true, shape: { kind: "pipe", z: 6.3, y: -1.6, r: 0.35, x0: -38, x1: 38 } });

// מים: קו ראשי מתחת למדרכה, הרחק משורשים; חיבור ומד מים
add({ id: "waterMain", layer: "water", label: "קו מים ראשי, עומק 1.3 מ'", underground: true, shape: { kind: "pipe", z: -1.8, y: -1.3, r: 0.15, x0: -38, x1: 38 } });
add({ id: "waterConn", layer: "water", label: "חיבור מים לבניין", underground: true, shape: { kind: "pipeZ", x: 3, y: -1.3, r: 0.08, z0: -8, z1: -1.8 } });

// ביוב: קו עמוק מתחת לנתיב החניה, שוחות מחוץ למסלולי נסיעה והליכה
add({ id: "sewerMain", layer: "sewer", label: "קו ביוב, עומק 2.6 מ'", underground: true, shape: { kind: "pipe", z: 4.8, y: -2.6, r: 0.3, x0: -38, x1: 38 } });
add({ id: "sewerConn", layer: "sewer", label: "חיבור ביוב מהבניין", underground: true, shape: { kind: "pipeZ", x: -3, y: -2.2, r: 0.12, z0: -8, z1: 4.8 } });

// כבאות: רחבה מול הכניסה, הידרנט ברחבה
add({ id: "firePad", layer: "fire", label: "רחבת כיבוי מול הכניסה, פנויה מעל הראש", shape: { kind: "box", x: FIRE_PAD.x, z: FIRE_PAD.z, w: FIRE_PAD.w, d: FIRE_PAD.d, y: 0.06, h: 0.02 } });
add({ id: "hydrant", layer: "fire", label: "הידרנט בצמוד לרחבה", shape: { kind: "pole", x: 6.8, z: 3, h: 1 } });

// סביבה: גדר חיה בין המסעה להולכי הרגל ובין החצר לרחוב
for (const x of [-32, -24, -16, 16, 24, 32]) add({ id: `hedge${x}`, layer: "env", label: "רצועת צמחייה מפרידה", shape: { kind: "box", x, z: BANDS.treeStrip + 0.6, w: 4, d: 0.8, y: 0, h: 0.9 } });
add({ id: "courtHedge", layer: "env", label: "גדר חיה בין החצר לרחוב", shape: { kind: "box", x: -26, z: -7.8, w: 20, d: 0.8, y: 0, h: 1.2 } });

// תכנון עירוני: קו בניין קדמי וקו מגרש
add({ id: "buildLine", layer: "plan", label: "קו בניין קדמי", shape: { kind: "line", z: BANDS.buildingFront, x0: -38, x1: 38 } });
// נכסים: גבול המגרש מול השטח הציבורי
add({ id: "propLine", layer: "prop", label: "גבול מגרש: מכאן שטח ציבורי", shape: { kind: "line", z: BANDS.propertyLine, x0: -38, x1: 38 } });

// חינוך ורווחה: מגרש משחקים בחצר, מסלול הליכה מוצל לאורך הרחוב
add({ id: "playground", layer: "edu", label: "מגרש משחקים בחצר, הרחק מהתנועה", shape: { kind: "box", x: -27, z: -17, w: 8, d: 6, y: 0.06, h: 0.04 } });
add({ id: "walkPath", layer: "edu", label: "מסלול הליכה רציף בצל העצים", shape: { kind: "box", x: 0, z: 1.1, w: 76, d: 1.6, y: 0.13, h: 0.02 } });
add({ id: "bench", layer: "edu", label: "ספסל בצל עץ", shape: { kind: "box", x: 9, z: -3.8, w: 2, d: 0.6, y: 0, h: 0.5 } });

// תאורה: עמודים בין העצים, עמודים נמוכים בחצר
for (const x of LAMP_X) add({ id: `lamp${x}`, layer: "light", label: "עמוד תאורה בין העצים, 6 מ'", shape: { kind: "pole", x, z: BANDS.treeStrip, h: 6 } });
for (const x of [-30, -24]) add({ id: `lowLamp${x}`, layer: "light", label: "עמוד נמוך בחצר, אור רך לקרקע", shape: { kind: "pole", x, z: -13, h: 1.1 } });

// חשמל ותקשורת: תוואי בצד הדרך מחוץ לשורשים, ארון בגומחה בבניין
add({ id: "powerLine", layer: "power", label: "תוואי חשמל ותקשורת, עומק 0.7 מ'", underground: true, shape: { kind: "pipe", z: -2.6, y: -0.7, r: 0.12, x0: -38, x1: 38 } });
add({ id: "powerCab", layer: "power", label: "ארון חשמל בגומחה בבניין", shape: { kind: "box", x: -13, z: -8.3, w: 1.6, d: 0.6, y: 0, h: 1.6 } });

// תחזוקה: מכסים נגישים: מד מים, שוחות ביוב
add({ id: "waterBox", layer: "maint", label: "תא מד מים בשולי המדרכה", shape: { kind: "lid", x: 3, z: -2.4, r: 0.45 } });
for (const x of [-25, 25]) add({ id: `sewerLid${x}`, layer: "maint", label: "שוחת ביוב בנתיב החניה", shape: { kind: "lid", x, z: 4.8, r: 0.6 } });

export const OPTIMAL_OBJECTS: OptimalObject[] = objs;

// שכבות בלי ייצוג במרחב: מה הן עושות במודל.
export const NON_SPATIAL: Record<string, string> = {
  lic: "רישוי אינו רכיב במרחב. במודל הוא שרשרת: כל תנאי בהיתר מקושר לסעיף בתכנית שממנו נגזר.",
};

// תפקיד כל שכבה במודל, במשפט אחד.
export const ROLE: Record<string, string> = {
  arch: "הבניין פונה לרחוב בכניסה אחת ברורה, ונפתח לחצר דרך המועדון.",
  land: "עצי הרחוב ברצועה אחת נותנים צל רציף, והשורשים מקבלים מקום משלהם.",
  roads: "רחוב מקומי: מסעה, נתיב חניה, מדרכה רחבה ומעבר חציה עם שדה ראייה פנוי.",
  sanit: "האשפה יוצאת מקצה הבניין אל מפרץ פינוי, רחוק מהכניסה ומחוץ לנתיב.",
  drain: "הנגר זורם אל אבן השפה ואל ערוגת חלחול נמוכה, ולא אל ההולכים.",
  water: "קו המים עובר מתחת למדרכה, הרחק מהשורשים ומהביוב.",
  sewer: "הביוב עמוק, מתחת לנתיב החניה, והשוחות מחוץ למסלולי הנסיעה וההליכה.",
  fire: "רחבת הכיבוי מול הכניסה, פנויה מעצים ומעמודים, וההידרנט צמוד אליה.",
  env: "רצועת צמחייה מפרידה בין התנועה לבין ההולכים ולבין החצר.",
  plan: "קו הבניין מצמיד את החזית הפעילה לרחוב.",
  lic: "כל תנאי היתר מקושר לסעיף בתכנית.",
  prop: "גבול המגרש מסמן איפה מתחיל השטח הציבורי ומי מתחזק אותו.",
  edu: "מסלול הליכה מוצל, ספסל בצל ומגרש משחקים בחצר המוגנת.",
  light: "עמודי התאורה בין העצים, ובחצר עמודים נמוכים עם אור רך.",
  power: "תוואי החשמל בצד הדרך מחוץ לשורשים, והארון בגומחה בבניין.",
  maint: "כל מכסה נגיש בלי לפרק מדרכה, נטיעה או נתיב נסיעה.",
};
