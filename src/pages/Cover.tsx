import { useState } from "react";
import { AppIcon } from "../components/LayerIcon";
import { LAYER_COLOR } from "../data/layer-visual";

// הכריכה: הרגש לפני הכלי. אמנות מונפשת, הייקו, חזון, מטרה, הכלי, בעיה ופתרון, וסרטון.
// הלוגו בסרגל של האפליקציה מוביל לכאן, והכפתור "כניסה" מוביל למודל.
export function Cover() {
  const [shared, setShared] = useState(false);
  const share = async () => {
    const url = window.location.origin + "/#/";
    const data = { title: "תשתיות בקורלציה", text: "רחוב שבו כל תשתית עונה לעצמה, וגם לשכנות שלה.", url };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
      }
    } catch {
      /* המשתמש ביטל את השיתוף */
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf8f2] text-[var(--color-ink)]" dir="rtl">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-6 md:px-10 lg:min-h-screen lg:grid-cols-[1.618fr_1fr] lg:items-center lg:gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <AppIcon size={44} />
            <span className="text-sm font-medium tracking-wide text-[var(--color-burgundy)]">מערכת יועצת לתכנון רב-תשתיתי</span>
            <span className="mr-auto">
              <ai-menu brand="ashdod" chat="https://claude.ai/code/session_018qeN1A7ZAVPpQTu2izueUd"></ai-menu>
            </span>
          </div>

          <h1 className="text-4xl font-bold leading-tight text-[var(--color-burgundy)] md:text-5xl">תשתיות בקורלציה</h1>

          <CoverArt />

          <p className="border-r-2 border-[var(--color-burgundy)] pr-4 text-lg font-light leading-relaxed text-[var(--gray-5)] md:text-xl" aria-label="הייקו">
            שורש מחפש מים,
            <br />
            הצינור עובר לידו בשקט,
            <br />
            רחוב אחד נושם.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#/optimal" className="bg-[var(--color-burgundy)] px-8 py-3 text-lg font-bold text-white shadow-lg transition hover:shadow-xl">
              כניסה לאפליקציה
            </a>
            <button type="button" onClick={share} className="bg-white px-5 py-3 text-base font-medium shadow-md hover:shadow-lg">
              {shared ? "הקישור הועתק" : "שיתוף"}
            </button>
            <a href="/media/course.mp4" target="_blank" rel="noreferrer" className="px-3 py-3 text-base underline underline-offset-4">
              הסרטון המלא לקורס, 2 דקות
            </a>
          </div>
          <dl className="grid gap-3 md:grid-cols-3">
            <Card term="חזון" text="עיר שבה כל תשתית עונה לעצמה, ובאותו רגע גם לשכנות שלה." />
            <Card term="מטרה" text="רחוב שבו הדרישות של כל המערכות מתקיימות יחד, בכמה שפחות סתירות." />
            <Card term="הכלי" text="מודל אופטימלי של 16 תשתיות ו-31 הנחיות. המחשב בודק כל הנחיה על הגיאומטריה." />
          </dl>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1 bg-[#fbe3e1] p-3 text-sm">
              <p className="text-sm font-bold text-[#a3180f]">הבעיה</p>
              <p className="leading-relaxed">כל מערכת מתוכננת לבד, וההתנגשות מתגלה רק בשטח: עץ מעל קו מים, עמוד בתוך רחבת כיבוי, ביוב מתחת לנתיב.</p>
            </div>
            <div className="space-y-1 bg-[#e3f1e4] p-3 text-sm">
              <p className="text-sm font-bold text-[#1f5a2a]">הפתרון</p>
              <p className="leading-relaxed">מתכננים את השכבות יחד. כל הנחיה נבדקת מול השכבות האחרות, לפני שיוצקים בטון.</p>
            </div>
          </div>

          <p className="text-xs text-[var(--gray-4)]">אידיאל תיאורטי, לא אתר אמיתי. המרחקים הם הנחה לכיול מול יועצים, ולא תקן.</p>
        </div>

        <figure className="mx-auto w-full max-w-[380px] space-y-2 lg:max-w-[calc((100vh-90px)*9/16)]">
          <video
            className="aspect-[9/16] w-full bg-black shadow-2xl"
            src="/media/short.mp4"
            poster="/media/short-poster.jpg"
            controls
            playsInline
            preload="metadata"
            aria-label="סרטון: תשתיות בקורלציה, 50 שניות"
          />
          <figcaption className="text-center text-sm text-[var(--gray-5)]">50 שניות: איך כל תשתית עונה לאחרות, והבינה כשותפה למיקסום. עם קול.</figcaption>
        </figure>
      </div>
    </div>
  );
}

function Card({ term, text }: { term: string; text: string }) {
  return (
    <div className="space-y-1 bg-white p-3 text-sm shadow-[0_1px_8px_rgba(0,0,0,0.08)]">
      <dt className="text-sm font-bold text-[var(--color-burgundy)]">{term}</dt>
      <dd className="leading-relaxed">{text}</dd>
    </div>
  );
}

// אמנות מונפשת: חתך רחוב בשרטוט קו. כל תשתית בצבע שלה, והעומק כתוב לידה.
function CoverArt() {
  const pipes: { id: string; name: string; depth: string; y: number; w: number; dur: number }[] = [
    { id: "power", name: "חשמל", depth: "0.7 מ'", y: 146, w: 2, dur: 1.4 },
    { id: "water", name: "מים", depth: "1.3 מ'", y: 168, w: 3, dur: 2.2 },
    { id: "drain", name: "ניקוז", depth: "1.6 מ'", y: 186, w: 4, dur: 3 },
    { id: "sewer", name: "ביוב", depth: "2.6 מ'", y: 222, w: 5, dur: 3.8 },
  ];
  const ink = "#2b2b2b";
  return (
    <svg viewBox="0 0 700 250" className="max-h-[30vh] w-full" role="img" aria-label="חתך רחוב: בניין, עץ ועמוד תאורה מעל הקרקע, וארבעה קווי צנרת זורמים בעומקים שונים">
      <style>{`
        .flow { stroke-dasharray: 18 8; animation: flow linear infinite; }
        @keyframes flow { to { stroke-dashoffset: -52; } }
        .sway { transform-origin: 470px 120px; animation: sway 6s ease-in-out infinite alternate; }
        @keyframes sway { from { transform: rotate(-0.8deg); } to { transform: rotate(0.8deg); } }
        .glow { animation: glow 3s ease-in-out infinite alternate; }
        @keyframes glow { from { opacity: .25; } to { opacity: .7; } }
        @media (prefers-reduced-motion: reduce) { .flow, .sway, .glow { animation: none; } }
      `}</style>
      <defs>
        <pattern id="soil" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#cbbf9f" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="120" width="700" height="130" fill="url(#soil)" opacity="0.6" />
      <line x1="0" x2="700" y1="120" y2="120" stroke={ink} strokeWidth="1.5" />
      {/* בניין: מסה וקומות */}
      <rect x="570" y="14" width="110" height="106" fill={LAYER_COLOR.arch} fillOpacity="0.1" stroke={LAYER_COLOR.arch} strokeWidth="1.5" />
      {[1, 2, 3, 4, 5].map((f) => <line key={f} x1="570" x2="680" y1={14 + f * 17.7} y2={14 + f * 17.7} stroke={LAYER_COLOR.arch} strokeOpacity="0.35" />)}
      <rect x="566" y="96" width="10" height="24" fill={LAYER_COLOR.arch} fillOpacity="0.5" />
      {/* עץ ושורשים */}
      <g className="sway">
        <line x1="470" x2="470" y1="120" y2="74" stroke={LAYER_COLOR.land} strokeWidth="2" />
        <ellipse cx="470" cy="56" rx="38" ry="26" fill={LAYER_COLOR.land} fillOpacity="0.14" stroke={LAYER_COLOR.land} strokeWidth="1.5" />
      </g>
      <ellipse cx="470" cy="124" rx="38" ry="22" fill="none" stroke={LAYER_COLOR.land} strokeDasharray="3 3" strokeOpacity="0.8" />
      <text x="470" y="160" fontSize="10" textAnchor="middle" fill={LAYER_COLOR.land}>אזור שורשים</text>
      {/* עמוד תאורה בין העצים */}
      <line x1="372" x2="372" y1="120" y2="48" stroke={LAYER_COLOR.light} strokeWidth="2" />
      <line x1="372" x2="352" y1="48" y2="48" stroke={LAYER_COLOR.light} strokeWidth="2" />
      <path className="glow" d="M346 50 L332 96 L372 96 L358 50 Z" fill={LAYER_COLOR.light} fillOpacity="0.25" />
      {/* מסעה ורחבת כיבוי */}
      <rect x="0" y="114" width="300" height="6" fill="#4a4b4d" />
      <rect x="180" y="110" width="110" height="4" fill={LAYER_COLOR.fire} />
      <text x="235" y="104" fontSize="10" textAnchor="middle" fill={LAYER_COLOR.fire}>רחבת כיבוי פנויה</text>
      {/* צנרת זורמת, כל קו בעומק משלו */}
      {pipes.map((p) => (
        <g key={p.id}>
          <line className="flow" x1="0" x2="640" y1={p.y} y2={p.y} stroke={LAYER_COLOR[p.id]} strokeWidth={p.w} strokeLinecap="round" style={{ animationDuration: `${p.dur}s` }} />
          <text x="694" y={p.y + 4} fontSize="11" textAnchor="start" fill={ink}>
            <tspan fontWeight="700" fill={LAYER_COLOR[p.id]}>{p.name}</tspan> {p.depth}
          </text>
        </g>
      ))}
    </svg>
  );
}
