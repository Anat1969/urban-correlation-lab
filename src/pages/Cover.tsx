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
          </div>

          <h1 className="text-4xl font-bold leading-tight text-[var(--color-burgundy)] md:text-5xl">תשתיות בקורלציה</h1>

          <CoverArt />

          <p className="border-r-4 border-[var(--color-burgundy)] pr-4 text-lg leading-relaxed text-[var(--gray-5)] md:text-xl" aria-label="הייקו">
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
              הסרטון המלא לקורס, 4 דקות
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
            aria-label="סרטון: תשתיות בקורלציה, דקה אחת"
          />
          <figcaption className="text-center text-sm text-[var(--gray-5)]">דקה אחת: איך כל תשתית עונה לאחרות. עם קול.</figcaption>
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

// אמנות מונפשת: חתך רחוב. מעל הקרקע בניין, עץ ועמוד. מתחתיה ארבעה קווים זורמים, כל אחד בעומק משלו.
function CoverArt() {
  const pipes: { id: string; y: number; w: number; dur: number }[] = [
    { id: "power", y: 150, w: 3, dur: 1.6 },
    { id: "water", y: 172, w: 5, dur: 2.4 },
    { id: "drain", y: 196, w: 7, dur: 3.2 },
    { id: "sewer", y: 226, w: 8, dur: 4 },
  ];
  return (
    <svg viewBox="0 0 700 250" className="max-h-[30vh] w-full" role="img" aria-label="חתך רחוב: בניין, עץ ועמוד תאורה מעל הקרקע, וצנרת זורמת מתחתיה">
      <style>{`
        .flow { stroke-dasharray: 14 10; animation: flow linear infinite; }
        @keyframes flow { to { stroke-dashoffset: -48; } }
        .sway { transform-origin: 470px 120px; animation: sway 5s ease-in-out infinite alternate; }
        @keyframes sway { from { transform: rotate(-1.2deg); } to { transform: rotate(1.2deg); } }
        .glow { animation: glow 3s ease-in-out infinite alternate; }
        @keyframes glow { from { opacity: .35; } to { opacity: .8; } }
        @media (prefers-reduced-motion: reduce) { .flow, .sway, .glow { animation: none; } }
      `}</style>
      <rect x="0" y="120" width="700" height="130" fill="#efe6d2" />
      <line x1="0" x2="700" y1="120" y2="120" stroke="#8a7a5a" strokeWidth="2" />
      {/* בניין */}
      <rect x="560" y="10" width="120" height="110" fill={LAYER_COLOR.arch} opacity="0.9" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={575 + c * 36} y={22 + r * 24} width="20" height="13" fill="#f1d58a" opacity={(r + c) % 3 ? 0.35 : 0.9} />))}
      {/* עץ ושורשים */}
      <g className="sway">
        <rect x="466" y="70" width="8" height="50" fill="#5d4630" />
        <circle cx="470" cy="58" r="34" fill={LAYER_COLOR.land} opacity="0.9" />
        <circle cx="448" cy="70" r="20" fill="#4f8240" />
        <circle cx="494" cy="68" r="22" fill="#3d6e32" />
      </g>
      <ellipse cx="470" cy="128" rx="44" ry="26" fill="none" stroke={LAYER_COLOR.land} strokeDasharray="4 4" opacity="0.7" />
      {/* עמוד תאורה בין העצים */}
      <rect x="360" y="40" width="4" height="80" fill="#3d4247" />
      <rect x="338" y="40" width="26" height="4" fill="#3d4247" />
      <circle className="glow" cx="340" cy="50" r="14" fill="#ffd36a" />
      {/* מסעה */}
      <rect x="0" y="114" width="300" height="6" fill="#4a4b4d" />
      {/* צנרת זורמת */}
      {pipes.map((p) => (
        <line key={p.id} className="flow" x1="0" x2="700" y1={p.y} y2={p.y} stroke={LAYER_COLOR[p.id]} strokeWidth={p.w} strokeLinecap="round" style={{ animationDuration: `${p.dur}s` }} />
      ))}
      {[["חשמל", 150], ["מים", 172], ["ניקוז", 196], ["ביוב", 226]].map(([t, y]) => (
        <text key={t} x="690" y={Number(y) - 6} fontSize="12" textAnchor="start" fill="#5a4a32">{t}</text>
      ))}
    </svg>
  );
}
