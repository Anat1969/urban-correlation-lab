import type { ReactNode } from "react";
import { BANDS, OPTIMAL_OBJECTS, type OptimalObject } from "../data/optimal-model";
import { LAYER_COLOR } from "./OptimalScene";

// חתך רחוב טיפוסי, מאותם נתונים של המודל. הבניין מימין, הרחוב משמאל (קריאה מימין לשמאל).
// מעל הקרקע: 1:1. מתחת לקרקע: מוגדל פי 2, כדי שהעומקים ייקראו.
const Z0 = -10;
const Z1 = 16.5;
const W = 1040;
const PX = (W - 40) / (Z1 - Z0); // פיקסלים למטר באופק
const GROUND = 400;
const UP = PX; // מעל הקרקע
const DOWN = PX * 2; // מתחת לקרקע
const sx = (z: number) => W - 20 - (z - Z0) * PX;
const sy = (y: number) => (y >= 0 ? GROUND - y * UP : GROUND - y * DOWN);

const get = (id: string) => OPTIMAL_OBJECTS.find((o) => o.id === id)!;
type Box = { x: number; z: number; w: number; d: number; y: number; h: number };
type Pipe = { z: number; y: number; r: number };

export function SectionView({ activeLayers, activeObjects, onPick }: { activeLayers: Set<string>; activeObjects: Set<string>; onPick: (id: string) => void }) {
  const any = activeLayers.size > 0 || activeObjects.size > 0;
  const isOn = (o: OptimalObject) => (activeObjects.size > 0 ? activeObjects.has(o.id) : activeLayers.has(o.layer));
  const op = (o: OptimalObject) => (!any ? 1 : isOn(o) ? 1 : 0.12);

  const Item = ({ id, children }: { id: string; children: ReactNode }) => {
    const o = get(id);
    return (
      <g
        opacity={op(o)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={o.label}
        onClick={() => onPick(id)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(id)}
      >
        <title>{o.label}</title>
        {children}
      </g>
    );
  };
  const band = (id: string, color?: string) => {
    const b = get(id).shape as Box;
    return <rect x={sx(b.z + b.d / 2)} y={sy(b.y + b.h) - 2} width={b.d * PX} height={Math.max(b.h * UP, 4)} fill={color ?? LAYER_COLOR[get(id).layer]} />;
  };
  const pipe = (id: string, labelSide: 1 | -1 = 1) => {
    const o = get(id);
    const p = o.shape as Pipe;
    const r = Math.max(p.r * DOWN, 6);
    const cx = sx(p.z);
    const cy = sy(p.y);
    return (
      <Item id={id}>
        <circle cx={cx} cy={cy} r={r} fill={LAYER_COLOR[o.layer]} />
        <text x={cx + labelSide * (r + 6)} y={cy + 4} fontSize={12} textAnchor={labelSide === 1 ? "end" : "start"} fill="#222">
          {o.label}
        </text>
      </Item>
    );
  };

  const bld = get("bld").shape as Box;
  const tree = get("tree12").shape as { z: number; r: number };
  const lamp = get("lamp8").shape as { z: number; h: number };
  const sw = get("swale").shape as Box;
  const water = get("waterMain").shape as Pipe;
  const sewer = get("sewerMain").shape as Pipe;
  const dim = (z0: number, z1: number, y: number, label: string) => (
    <g fontSize={12} fill="#444">
      <line x1={sx(z0)} x2={sx(z1)} y1={y} y2={y} stroke="#444" strokeWidth={1} />
      <line x1={sx(z0)} x2={sx(z0)} y1={y - 5} y2={y + 5} stroke="#444" />
      <line x1={sx(z1)} x2={sx(z1)} y1={y - 5} y2={y + 5} stroke="#444" />
      <text x={(sx(z0) + sx(z1)) / 2} y={y - 6} textAnchor="middle">{label}</text>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${W} 660`} className="h-full w-full" role="img" aria-label="חתך רחוב טיפוסי של המודל האופטימלי">
      {/* אדמה */}
      <rect x={0} y={GROUND} width={W} height={660 - GROUND} fill="#efe6d2" />
      <line x1={0} x2={W} y1={GROUND} y2={GROUND} stroke="#8a7a5a" strokeWidth={1.5} />
      {[1, 2, 3].map((d) => (
        <g key={d}>
          <line x1={W - 14} x2={W} y1={sy(-d)} y2={sy(-d)} stroke="#8a7a5a" />
          <text x={W - 18} y={sy(-d) + 4} fontSize={11} textAnchor="start" fill="#8a7a5a">{`עומק ${d} מ'`}</text>
        </g>
      ))}

      {/* בניין */}
      <Item id="bld">
        <rect x={sx(BANDS.buildingFront)} y={sy(10)} width={sx(Z0) - sx(BANDS.buildingFront)} height={10 * UP} fill={LAYER_COLOR.arch} opacity={0.85} />
        <text x={sx(BANDS.buildingFront) + 8} y={sy(9.3)} fontSize={13} textAnchor="end" fill="#fff">{`בניין, ${bld.h} מ'`}</text>
      </Item>
      <Item id="powerCab">
        <rect x={sx(-8.0)} y={sy(1.6)} width={0.6 * PX} height={1.6 * UP} fill={LAYER_COLOR.power} />
      </Item>

      {/* קווי בניין ומגרש */}
      <Item id="buildLine">
        <line x1={sx(BANDS.buildingFront)} x2={sx(BANDS.buildingFront)} y1={sy(11.5)} y2={GROUND} stroke={LAYER_COLOR.plan} strokeDasharray="6 4" strokeWidth={1.5} />
        <text x={sx(BANDS.buildingFront)} y={sy(11.8)} fontSize={12} textAnchor="middle" fill={LAYER_COLOR.plan}>קו בניין</text>
      </Item>
      <Item id="propLine">
        <line x1={sx(BANDS.propertyLine)} x2={sx(BANDS.propertyLine)} y1={sy(11.5)} y2={sy(-3.2)} stroke={LAYER_COLOR.prop} strokeDasharray="2 4" strokeWidth={1.5} />
        <text x={sx(BANDS.propertyLine)} y={sy(11.8)} fontSize={12} textAnchor="middle" fill={LAYER_COLOR.prop}>גבול מגרש</text>
      </Item>

      {/* פני השטח */}
      <Item id="swale">
        <rect x={sx(sw.z + sw.d / 2)} y={GROUND} width={sw.d * PX} height={-sw.y * DOWN} fill={LAYER_COLOR.drain} opacity={0.8} />
        <text x={sx(sw.z)} y={GROUND + 30} fontSize={11} textAnchor="middle" fill="#1d4f7a">ערוגת חלחול</text>
      </Item>
      <Item id="bench">
        <rect x={sx(-3.5)} y={sy(0.5)} width={0.6 * PX} height={0.5 * UP} fill={LAYER_COLOR.edu} />
      </Item>
      <Item id="sidewalk">{band("sidewalk", "#c9c4ba")}</Item>
      <Item id="walkPath">{band("walkPath")}</Item>
      <Item id="parking">{band("parking", "#6e6e6e")}</Item>
      <Item id="roadway">{band("roadway", "#4a4a4a")}</Item>
      <Item id="farSidewalk">{band("farSidewalk", "#c9c4ba")}</Item>
      <Item id="firePad">
        <rect x={sx(10.5)} y={sy(0.35)} width={7 * PX} height={5} fill={LAYER_COLOR.fire} />
        <text x={sx(7)} y={sy(0.6)} fontSize={12} textAnchor="middle" fill={LAYER_COLOR.fire}>רחבת כיבוי, פנויה מעל</text>
      </Item>
      <Item id="hedge16">
        <rect x={sx(3.3)} y={sy(0.9)} width={0.8 * PX} height={0.9 * UP} fill={LAYER_COLOR.env} />
      </Item>

      {/* עץ ושורשים */}
      <Item id="tree12">
        <rect x={sx(tree.z) - 3} y={sy(3.2)} width={6} height={3.2 * UP} fill="#5a4632" />
        <ellipse cx={sx(tree.z)} cy={sy(3 + tree.r * 0.7)} rx={tree.r * PX} ry={tree.r * 0.7 * UP} fill={LAYER_COLOR.land} opacity={0.85} />
        <ellipse cx={sx(tree.z)} cy={GROUND} rx={tree.r * PX} ry={1.5 * DOWN} fill="none" stroke={LAYER_COLOR.land} strokeDasharray="5 4" />
        <text x={sx(tree.z)} y={sy(-1.62)} fontSize={11} textAnchor="middle" fill={LAYER_COLOR.land}>אזור שורשים</text>
      </Item>
      {/* עמוד תאורה: בין העצים, באותה רצועה */}
      <Item id="lamp8">
        <rect x={sx(lamp.z) - 2 - 0.5 * PX} y={sy(lamp.h)} width={4} height={lamp.h * UP} fill={LAYER_COLOR.light} />
        <rect x={sx(lamp.z + 1.2) - 0.5 * PX} y={sy(lamp.h)} width={1.2 * PX} height={4} fill={LAYER_COLOR.light} />
        <text x={sx(tree.z + tree.r) - 8} y={sy(5.4)} fontSize={12} textAnchor="start" fill="#7a5c00">עמוד תאורה, בין העצים לאורך הרחוב</text>
      </Item>

      {/* מכסים */}
      <Item id="waterBox"><rect x={sx(-2.4) - 8} y={GROUND - 7} width={16} height={4} fill={LAYER_COLOR.maint} /></Item>
      <Item id="sewerLid25"><rect x={sx(4.8) - 10} y={sy(0.08) - 4} width={20} height={4} fill={LAYER_COLOR.maint} /></Item>
      <Item id="inlet15"><rect x={sx(6.2) - 8} y={sy(0.08) - 4} width={16} height={4} fill={LAYER_COLOR.drain} /></Item>

      {/* צנרת */}
      {pipe("powerLine", 1)}
      {pipe("waterMain", -1)}
      {pipe("drainPipe", -1)}
      {pipe("sewerMain", 1)}

      {/* מידות */}
      {dim(water.z, sewer.z, sy(-3.05), `הפרדה בין מים לביוב: ${(sewer.z - water.z).toFixed(1)} מ'`)}
      <text x={(sx(BANDS.sidewalk[0]) + sx(BANDS.sidewalk[1])) / 2} y={sy(10.6)} fontSize={13} textAnchor="middle" fill="#333">
        {`מדרכה ${BANDS.sidewalk[1] - BANDS.sidewalk[0]} מ'`}
      </text>
      <text x={(sx(BANDS.roadway[0]) + sx(BANDS.roadway[1])) / 2} y={sy(10.6)} fontSize={13} textAnchor="middle" fill="#333">
        {`מסעה ${BANDS.roadway[1] - BANDS.roadway[0]} מ'`}
      </text>
      <text x={(sx(BANDS.parking[0]) + sx(BANDS.parking[1])) / 2} y={sy(10.6)} fontSize={13} textAnchor="middle" fill="#333">חניה</text>
      <text x={20} y={650} fontSize={11} textAnchor="end" fill="#666">מתחת לקרקע הקנה מוגדל פי 2. חתך טיפוסי: עץ ועמוד תאורה מוצגים יחד, אף שבמודל הם מתחלפים לאורך הרחוב.</text>
    </svg>
  );
}
