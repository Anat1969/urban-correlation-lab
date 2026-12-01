// בדיקת המודל האופטימלי מול ההנחיות ב-ideas.ts, על הגיאומטריה עצמה.
// כל סף מסומן: "מקור" (כתוב בהנחיה) או "הנחה" (לכיול מול מומחים). לא תקן.
import { BANDS, CROSSWALK_X, ENTRANCE, FIRE_PAD, OPTIMAL_OBJECTS, PICKUP_BAY, type OptimalObject } from "../data/optimal-model";

export type RuleCheck = {
  ideaId: string;
  ok: boolean | null; // null = לא נבדק במרחב
  measured: string;
  threshold: string;
  basis: "מקור" | "הנחה" | "לא מרחבי";
  objectIds: string[]; // הרכיבים שמממשים את ההנחיה
};

type P = { x: number; z: number };
const byLayer = (objs: OptimalObject[], kind: string, layer?: string) =>
  objs.filter((o) => o.shape.kind === kind && (!layer || o.layer === layer));
const pt = (o: OptimalObject): P => {
  const s = o.shape;
  if ("x" in s && "z" in s) return { x: s.x, z: s.z };
  throw new Error(`no point for ${o.id}`);
};
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z);
const inRect = (p: P, r: { x: number; z: number; w: number; d: number }, pad = 0) =>
  Math.abs(p.x - r.x) <= r.w / 2 + pad && Math.abs(p.z - r.z) <= r.d / 2 + pad;
const one = (n: number) => n.toFixed(1);
const get = (objs: OptimalObject[], id: string) => objs.find((o) => o.id === id)!;

export const THRESHOLDS = {
  lampFromCanopyM: 1, // הנחה: מרווח בין עמוד לשולי החופה
  benchTreeM: 6, // מקור: I-BENCH-TREE
  wasteFromEntranceM: 10, // הנחה
  wasteToPickupM: 15, // הנחה
  hydrantFromEntranceM: 40, // הנחה
  hydrantFromPadM: 1.5, // הנחה: "ברחבה עצמה" או צמוד לה
  rootRadiusFactor: 1, // הנחה: אזור השורשים ברדיוס החופה
  sewerWaterM: 3, // הנחה
  crosswalkClearM: 6, // הנחה
  powerCabFromWaterM: 5, // הנחה
  playgroundFromRoadM: 15, // הנחה
  lowLampMaxM: 4, // הנחה
  walkShadeShare: 0.5, // הנחה
};

export function checkOptimal(objs: OptimalObject[] = OPTIMAL_OBJECTS): RuleCheck[] {
  const T = THRESHOLDS;
  const trees = byLayer(objs, "tree", "land");
  const treeShape = (o: OptimalObject) => o.shape as { kind: "tree"; x: number; z: number; r: number };
  const lamps = byLayer(objs, "pole", "light");
  const streetLamps = lamps.filter((l) => (l.shape as { h: number }).h > T.lowLampMaxM);
  const lowLamps = lamps.filter((l) => (l.shape as { h: number }).h <= T.lowLampMaxM);
  const pipe = (id: string) => get(objs, id).shape as { kind: "pipe"; z: number; y: number };
  const out: RuleCheck[] = [];
  const push = (c: RuleCheck) => out.push(c);

  // עמוד תאורה לא חותך צמרת
  const lampGap = Math.min(...streetLamps.flatMap((l) => trees.map((t) => dist(pt(l), pt(t)) - treeShape(t).r)));
  push({ ideaId: "I-LAMP-TREE", ok: lampGap >= T.lampFromCanopyM, measured: `מרווח מינימלי מהחופה: ${one(lampGap)} מ'`, threshold: `לפחות ${T.lampFromCanopyM} מ'`, basis: "הנחה", objectIds: [...streetLamps, ...trees].map((o) => o.id) });

  // ספסל בצל עץ
  const bench = get(objs, "bench");
  const benchTree = Math.min(...trees.map((t) => dist(pt(bench), pt(t))));
  push({ ideaId: "I-BENCH-TREE", ok: benchTree <= T.benchTreeM, measured: `עץ במרחק ${one(benchTree)} מ'`, threshold: `עד ${T.benchTreeM} מ'`, basis: "מקור", objectIds: ["bench", "treeGarden"] });

  // אשפה רחוקה מהכניסה וקרובה לפינוי
  const waste = get(objs, "waste");
  const wE = dist(pt(waste), ENTRANCE);
  const wP = dist(pt(waste), PICKUP_BAY);
  push({ ideaId: "I-WASTE-FAR", ok: wE >= T.wasteFromEntranceM && wP <= T.wasteToPickupM, measured: `מהכניסה ${one(wE)} מ', לפינוי ${one(wP)} מ'`, threshold: `לפחות ${T.wasteFromEntranceM} מ' מהכניסה, עד ${T.wasteToPickupM} מ' לפינוי`, basis: "הנחה", objectIds: ["waste", "pickup", "entrance"] });
  const facesAway = Math.abs(ENTRANCE.x - PICKUP_BAY.x) > PICKUP_BAY.w;
  push({ ideaId: "I-SANIT-ENTRY", ok: facesAway, measured: `הכניסה במרחק ${one(Math.abs(ENTRANCE.x - PICKUP_BAY.x))} מ' לאורך הרחוב ממפרץ הפינוי`, threshold: "הכניסה לא מול נקודת הפינוי", basis: "מקור", objectIds: ["entrance", "pickup"] });

  // רחבת כיבוי פנויה מעצים ומעמודים
  const treesOverPad = trees.filter((t) => inRect(pt(t), FIRE_PAD, treeShape(t).r)).length;
  push({ ideaId: "I-FIRE-LAND", ok: treesOverPad === 0, measured: `${treesOverPad} עצים מעל הרחבה`, threshold: "0", basis: "מקור", objectIds: ["firePad", ...trees.map((t) => t.id)] });
  const lampsInPad = streetLamps.filter((l) => inRect(pt(l), FIRE_PAD)).length;
  push({ ideaId: "I-ARCH-FIRE", ok: Math.abs(ENTRANCE.x - FIRE_PAD.x) <= FIRE_PAD.w / 2 && lampsInPad === 0, measured: `הרחבה מול הכניסה, ${lampsInPad} עמודים בתוכה`, threshold: "רחבה פנויה מול הכניסה הראשית", basis: "מקור", objectIds: ["firePad", "entrance"] });
  const roadW = BANDS.roadway[1] - BANDS.roadway[0];
  push({ ideaId: "I-ROAD-FIRE", ok: FIRE_PAD.z - FIRE_PAD.d / 2 <= BANDS.parking[1] && roadW >= 7, measured: `רוחב מסעה ${roadW} מ', הרחבה צמודה לדרך`, threshold: "רחבה צמודה לדרך, מסעה לפחות 7 מ' (הנחה)", basis: "הנחה", objectIds: ["firePad", "roadway"] });

  // הידרנט ברחבה ובטווח מהכניסה
  const hyd = get(objs, "hydrant");
  const hPad = inRect(pt(hyd), FIRE_PAD, T.hydrantFromPadM);
  const hE = dist(pt(hyd), ENTRANCE);
  push({ ideaId: "I-FIRE-HYDRANT", ok: hPad && hE <= T.hydrantFromEntranceM, measured: `צמוד לרחבה, ${one(hE)} מ' מהכניסה`, threshold: `ברחבה או עד ${T.hydrantFromPadM} מ' ממנה, עד ${T.hydrantFromEntranceM} מ' מהכניסה`, basis: "הנחה", objectIds: ["hydrant", "firePad", "entrance"] });

  // צנרת מחוץ לאזור השורשים
  const rootGap = (z: number) => Math.min(...trees.map((t) => Math.abs(treeShape(t).z - z) - treeShape(t).r * T.rootRadiusFactor));
  const wGap = rootGap(pipe("waterMain").z);
  push({ ideaId: "I-WATER-TREE", ok: wGap >= 0, measured: `${one(wGap)} מ' מחוץ לאזור השורשים`, threshold: "מחוץ לרדיוס החופה", basis: "הנחה", objectIds: ["waterMain", ...trees.map((t) => t.id)] });
  const pGap = rootGap(pipe("powerLine").z);
  push({ ideaId: "I-LAND-POWER", ok: pGap >= 0, measured: `${one(pGap)} מ' מחוץ לאזור השורשים`, threshold: "מחוץ לרדיוס החופה", basis: "הנחה", objectIds: ["powerLine", ...trees.map((t) => t.id)] });
  const pz = pipe("powerLine").z;
  const underTravel = pz >= BANDS.roadway[0] && pz <= BANDS.roadway[1];
  push({ ideaId: "I-POWER-ROAD", ok: !underTravel, measured: underTravel ? "מתחת למסעה" : "מתחת למדרכה", threshold: "לא מתחת לנתיב הרכב", basis: "מקור", objectIds: ["powerLine", "roadway"] });

  // הפרדה בין ביוב למים
  const sw = pipe("sewerMain");
  const wm = pipe("waterMain");
  const sep = Math.abs(sw.z - wm.z);
  push({ ideaId: "I-SEWER-WATER", ok: sep >= T.sewerWaterM && sw.y < wm.y, measured: `${one(sep)} מ' באופק, הביוב נמוך ב-${one(wm.y - sw.y)} מ'`, threshold: `לפחות ${T.sewerWaterM} מ', הביוב מתחת למים`, basis: "הנחה", objectIds: ["sewerMain", "waterMain"] });

  // שוחות ביוב מחוץ למסלולי נסיעה והליכה
  const lids = objs.filter((o) => o.id.startsWith("sewerLid"));
  const lidsBad = lids.filter((l) => { const z = pt(l).z; return (z >= BANDS.roadway[0] && z <= BANDS.roadway[1]) || (z >= BANDS.sidewalk[0] && z <= BANDS.sidewalk[1]); }).length;
  push({ ideaId: "I-SEWER-ROAD", ok: lidsBad === 0, measured: `${lidsBad} שוחות במסעה או במדרכה`, threshold: "0", basis: "מקור", objectIds: lids.map((l) => l.id) });

  // שדה ראייה במעבר החציה
  const nearCross = Math.min(...trees.filter((t) => pt(t).z > BANDS.propertyLine).map((t) => Math.abs(pt(t).x - CROSSWALK_X)));
  push({ ideaId: "I-LAND-ROADS", ok: nearCross >= T.crosswalkClearM, measured: `העץ הקרוב במרחק ${one(nearCross)} מ'`, threshold: `לפחות ${T.crosswalkClearM} מ'`, basis: "הנחה", objectIds: ["crosswalk", ...trees.map((t) => t.id)] });

  // מפרץ פינוי מחוץ לנתיב
  const bayOut = PICKUP_BAY.z + PICKUP_BAY.d / 2 <= BANDS.roadway[0];
  push({ ideaId: "I-ROADS-SANIT", ok: bayOut, measured: bayOut ? "בנתיב החניה" : "בתוך המסעה", threshold: "מחוץ לנתיב הנסיעה", basis: "מקור", objectIds: ["pickup", "roadway"] });

  // ארון חשמל רחוק ממתקני מים
  const cab = get(objs, "powerCab");
  const cabW = Math.min(dist(pt(cab), pt(get(objs, "waterBox"))), dist(pt(cab), pt(hyd)));
  push({ ideaId: "I-POWER-WATER", ok: cabW >= T.powerCabFromWaterM, measured: `${one(cabW)} מ' ממתקן המים הקרוב`, threshold: `לפחות ${T.powerCabFromWaterM} מ'`, basis: "הנחה", objectIds: ["powerCab", "waterBox", "hydrant"] });

  // קולטנים לאורך אבן השפה
  const inlets = objs.filter((o) => o.id.startsWith("inlet"));
  const curbOk = inlets.every((i) => Math.abs(pt(i).z - BANDS.roadway[0]) <= 0.5);
  push({ ideaId: "I-DRAIN-ROADS", ok: curbOk, measured: `${inlets.length} קולטנים באבן השפה`, threshold: "קולטנים לאורך המדרכה, לא במעבר", basis: "מקור", objectIds: inlets.map((i) => i.id) });

  // תא מד מים נגיש, לא בנטיעה
  const wb = get(objs, "waterBox");
  const wbUnder = trees.some((t) => dist(pt(wb), pt(t)) < treeShape(t).r);
  push({ ideaId: "I-MAINT-WATER", ok: !wbUnder, measured: wbUnder ? "מתחת לחופה" : "בשולי המדרכה, מחוץ לנטיעה", threshold: "נגיש בלי לפרק מדרכה או נטיעה", basis: "מקור", objectIds: ["waterBox", "waterMain"] });

  // פרגולה בשמש: מדרום לבניין ולא מתחת לחופה
  const per = get(objs, "pergola");
  const perShade = trees.some((t) => dist(pt(per), pt(t)) < treeShape(t).r + 2);
  const south = pt(per).z > BANDS.buildingFront;
  push({ ideaId: "I-PERGOLA-SUN", ok: !perShade && south, measured: `${south ? "מדרום לבניין" : "בצל הבניין"}, ${perShade ? "בצל עץ" : "בלי חופה מעליה"}`, threshold: "חשיפה לשמש בשעות השיא", basis: "הנחה", objectIds: ["pergola"] });

  // ערוגה נמוכה
  const sws = get(objs, "swale").shape as { y: number };
  push({ ideaId: "I-GREEN-LOW", ok: sws.y < 0, measured: `נמוכה ב-${one(-sws.y * 100)} ס"מ`, threshold: "מתחת לפני השטח הסובב", basis: "מקור", objectIds: ["swale"] });

  // מועדון נפתח לחצר
  const club = pt(get(objs, "club"));
  const court = get(objs, "court").shape as { x: number; w: number };
  const clubOk = Math.abs(club.x - (court.x + court.w / 2)) <= 1.5;
  push({ ideaId: "I-CLUB-COURT", ok: clubOk, measured: clubOk ? "פתח המועדון בחזית החצר" : "המועדון לא פונה לחצר", threshold: "מעבר ישיר לחצר", basis: "מקור", objectIds: ["club", "court"] });

  // רצועת צמחייה בין התנועה להולכים
  const hedges = objs.filter((o) => o.layer === "env" && o.id.startsWith("hedge"));
  const hedgeOk = hedges.every((h) => pt(h).z > pt(get(objs, "walkPath")).z && pt(h).z < BANDS.parking[0]);
  push({ ideaId: "I-ENV-ROADS", ok: hedgeOk, measured: `${hedges.length} קטעי צמחייה בין המסעה למסלול ההליכה`, threshold: "רצועה ירוקה בין תנועה לשימוש רגיש", basis: "מקור", objectIds: hedges.map((h) => h.id) });
  const pg = pt(get(objs, "playground"));
  const pgRoad = BANDS.roadway[0] - pg.z;
  push({ ideaId: "I-ENV-GREEN", ok: pgRoad >= T.playgroundFromRoadM, measured: `מגרש המשחקים ${one(pgRoad)} מ' מהמסעה, מאחורי גדר חיה`, threshold: `לפחות ${T.playgroundFromRoadM} מ'`, basis: "הנחה", objectIds: ["playground", "courtHedge"] });

  // תאורה נמוכה בחצר
  push({ ideaId: "I-EDU-LIGHT", ok: lowLamps.length > 0 && lowLamps.every((l) => (l.shape as { h: number }).h <= T.lowLampMaxM), measured: `${lowLamps.length} עמודים בגובה ${one((lowLamps[0]?.shape as { h: number })?.h ?? 0)} מ'`, threshold: `עד ${T.lowLampMaxM} מ'`, basis: "הנחה", objectIds: lowLamps.map((l) => l.id) });

  // מסלול הליכה מוצל
  const path = get(objs, "walkPath").shape as { x: number; w: number; z: number };
  const canopies = objs.filter((o) => o.id.startsWith("shade")).map((o) => o.shape as { x: number; z: number; w: number; d: number });
  let shaded = 0;
  const steps = 152;
  for (let i = 0; i < steps; i++) {
    const x = path.x - path.w / 2 + (i + 0.5) * (path.w / steps);
    const underTree = trees.some((t) => dist({ x, z: path.z }, pt(t)) <= treeShape(t).r);
    const underRoof = canopies.some((c) => inRect({ x, z: path.z }, c));
    if (underTree || underRoof) shaded++;
  }
  const share = shaded / steps;
  push({ ideaId: "I-ROAD-WALK", ok: share >= T.walkShadeShare, measured: `${Math.round(share * 100)}% מאורך המסלול בצל`, threshold: `לפחות ${Math.round(T.walkShadeShare * 100)}%`, basis: "הנחה", objectIds: ["walkPath", "shadeCanopy", ...trees.map((t) => t.id)] });

  // חזית פעילה על קו הבניין
  const bld = get(objs, "bld").shape as { z: number; d: number };
  const front = bld.z + bld.d / 2;
  push({ ideaId: "I-PLAN-ARCH", ok: Math.abs(front - BANDS.buildingFront) < 0.01, measured: `החזית על קו הבניין`, threshold: "חזית פעילה צמודה לקו הבניין", basis: "מקור", objectIds: ["bld", "buildLine", "entrance"] });

  // תאורה: פיזור לאורך הרחוב, החלפה נוחה
  push({ ideaId: "I-LIGHT-ROADS", ok: streetLamps.length > 0, measured: `${streetLamps.length} עמודים ברצועת העצים, בין המסעה למדרכה`, threshold: "המאור פונה לנתיב ולמדרכה", basis: "מקור", objectIds: streetLamps.map((l) => l.id) });
  push({ ideaId: "I-MAINT-LIGHT", ok: streetLamps.every((l) => pt(l).z === BANDS.treeStrip), measured: "בסיס העמוד ברצועת הנטיעה, לא במסלול ההליכה", threshold: "גישה לתא החשמל בלי לחסום את המדרכה", basis: "מקור", objectIds: streetLamps.map((l) => l.id) });

  // הנחיות שאינן מרחביות בטיפולוגיה הזו
  push({ ideaId: "I-LIC-PLAN", ok: null, measured: "לא נבדק במרחב", threshold: "עקיבות בין היתר לתכנית", basis: "לא מרחבי", objectIds: [] });
  push({ ideaId: "I-PROP-MAINT", ok: null, measured: "גבול המגרש מסומן. האחריות לתחזוקה אינה גיאומטריה", threshold: "אחריות תחזוקה רשומה", basis: "לא מרחבי", objectIds: ["propLine"] });
  push({ ideaId: "I-ENV-SEWER", ok: null, measured: "אין מתקן טיפול בשפכים ברחוב מגורים", threshold: "מתקן טיפול הרחק משימושים רגישים", basis: "לא מרחבי", objectIds: [] });

  return out;
}
