import { createRequire } from "node:module"; const require = createRequire(import.meta.url); const { chromium } = require("/opt/node22/lib/node_modules/playwright");
import fs from "node:fs";
const DIR = "/tmp/claude-0/course";
const BASE = process.env.BASE || "http://localhost:4173";
const DRY = process.env.DRY === "1";
const man = JSON.parse(fs.readFileSync("/tmp/claude-0/v2/manifest_c9.json", "utf8"));
const TITLES = {
  model: ["המודל האופטימלי", "אידיאל תיאורטי, שמולו בודקים כל תכנית"],
  graph: ["הקשרים בין התשתיות", "ממשק חד-צדדי: רק צד אחד יודע שהוא משפיע"],
  fire: ["דוגמה 1: כבאות ונוף", "רחבת כיבוי פנויה, וקירוי צל במקום העצים"],
  section: ["דוגמה 2: מתחת לקרקע", "כל קו בעומק משלו: חשמל, מים, ניקוז, ביוב"],
  light: ["דוגמה 3: תאורה ועצים", "התאורה בין העצים, לא מתחתם"],
  ai: ["התפקיד של הבינה המלאכותית", "28 מתוך 28 הנחיות מרחביות מתקיימות"],
  tri: ["שלשות", "אדם מחזיק זוג אחד. המודל מחזיק את כולן"],
};
const W = 1280, H = 720;
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, ...(DRY ? {} : { recordVideo: { dir: `${DIR}/raw`, size: { width: W, height: H } } }) });
const p = await ctx.newPage();
p.on("console", (m) => m.text().startsWith("missing") && console.log(m.text()));
const t0 = Date.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const timeline = [];
const css = `
  #vo-sub{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);width:max-content;max-width:1080px;background:rgba(17,17,17,.86);color:#fff;font:500 22px/1.5 Rubik,sans-serif;padding:9px 22px;direction:rtl;text-align:center;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.3);transition:opacity .3s}
  #vo-chip{position:fixed;top:62px;right:18px;z-index:99999;background:#6d1a2b;color:#fff;font:700 19px Rubik,sans-serif;padding:8px 15px;direction:rtl;box-shadow:0 6px 16px rgba(0,0,0,.25)}
  #vo-chip small{display:block;font:500 15px Rubik,sans-serif;background:#fff1a8;color:#111;margin:7px -15px -8px;padding:5px 15px}
  #vo-card{position:fixed;inset:0;z-index:99998;background:#fbf8f2;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;font-family:Rubik,sans-serif;text-align:center;transition:opacity .7s}
  #vo-card h1{font-size:64px;color:#6d1a2b;margin:0 0 24px}
  #vo-card h2{font-size:30px;font-weight:500;color:#222;margin:0 0 36px;max-width:950px;line-height:1.45}
  #vo-card .tag{background:#fff1a8;padding:7px 15px;font-size:20px}
  #vo-card .layers{display:flex;gap:7px;margin-top:34px}
  #vo-card .layers span{width:38px;height:8px}
  main > section > header:first-child,[aria-label="הסבר המסך"],ai-menu{display:none!important}`;
const setup = () => p.evaluate((css) => {
  if (document.getElementById("vo-sub")) return;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const s = document.createElement("div"); s.id = "vo-sub"; s.style.opacity = "0"; document.body.appendChild(s);
  const c = document.createElement("div"); c.id = "vo-chip"; c.style.display = "none"; document.body.appendChild(c);
}, css);
const sub = (t) => p.evaluate((t) => { const e = document.getElementById("vo-sub"); if (!e) return; const parts = (t || "").length > 95 ? t.split(/(?<=[^'"]\.)\s+/) : [t || ""]; e.innerHTML = parts.map((x) => `<div>${x}</div>`).join(""); e.style.opacity = t ? "1" : "0"; }, t);
const chip = (k) => p.evaluate((t) => { const e = document.getElementById("vo-chip"); if (!e) return; if (!t) { e.style.display = "none"; return; } e.style.display = "block"; e.innerHTML = `${t[0]}<small>${t[1]}</small>`; }, k ? TITLES[k] : null);
const card = (html) => p.evaluate((html) => {
  let c = document.getElementById("vo-card");
  if (!html) { if (c) { c.style.opacity = "0"; setTimeout(() => c.remove(), 800); } return; }
  if (!c) { c = document.createElement("div"); c.id = "vo-card"; document.body.appendChild(c); }
  const colors = ["#6d1a2b","#a04a5c","#2f6b3a","#6a9a5b","#3a3a3a","#d7261e","#7a6a55","#5c5c5c","#3f8ac4","#1d5fa8","#5b3f8c","#c99400","#e07b00","#2a8a8a","#c0607a","#8a5a6a"];
  c.innerHTML = html + `<div class="layers">${colors.map((x) => `<span style="background:${x}"></span>`).join("")}</div>`; c.style.opacity = "1";
}, html);
// לחיצה דרך ה-DOM, לפי aria-label או טקסט, בלי גלילה
const press = (text, starts = false, role = "button") => p.evaluate(([text, starts, role]) => {
  const bs = [...document.querySelectorAll(role === "tab" ? '[role="tab"]' : 'button,[role="button"]')];
  const m = (x) => { const t = (x.getAttribute("aria-label") || x.textContent || "").trim(); return starts ? t.includes(text) : t === text; };
  const b = bs.find(m);
  if (b) b.dispatchEvent(new MouseEvent("click", { bubbles: true })); else console.log("missing " + text);
}, [text, starts, role]);
const go = async (hash) => { await p.evaluate((h) => (location.hash = h), hash); await sleep(1300); await setup(); await p.evaluate(() => window.scrollTo(0, 0)); };
const rot = async (dir, n = 1) => { for (let i = 0; i < n; i++) { await press(dir > 0 ? "סיבוב שמאלה" : "סיבוב ימינה"); await sleep(220); } };

const actions = {
  "intro:0": () => card(`<h1>תשתיות בקורלציה</h1><h2>איך כל תשתית נותנת מענה לעצמה,<br>ובאותו זמן גם לתשתיות האחרות</h2><span class="tag">לסטודנטים בקורס תשתיות</span>`),
  "model:0": async () => { await card(null); await press("הפעלה"); },
  "model:1": () => rot(-1, 2),
  "graph:0": () => go("#/ideal"),
  "graph:1": () => press("תחום כבאות"),
  "fire:0": async () => { await go("#/optimal"); await press("כבאות"); },
  "fire:1": () => press("רחבת הכיבוי תישאר", true),
  "fire:2": () => press("קירוב"),
  "fire:3": async () => { await press("איפוס תצוגה"); await rot(-1, 1); },
  "section:0": async () => { await press("נקה בחירה"); await press("חתך רחוב"); },
  "section:1": () => press("ביוב"),
  "section:2": () => press("מים"),
  "light:0": async () => { await press("מבט כללי"); await press("נקה בחירה"); await press("תאורה"); },
  "light:1": () => press("עמודי תאורה ימוקמו", true),
  "ai:0": async () => { await press("נקה בחירה"); await press("איפוס תצוגה"); },
  "ai:1": () => rot(1, 2),
  "ai:2": () => rot(1, 2),
  "tri:0": async () => { await go("#/ideal"); await press("שלשות", false, "tab"); },
  "tri:1": () => press("הבאה"),
  "end:0": async () => { await go("#/optimal"); await press("הפעלה"); },
  "end:1": () => card(`<h1>שאלה לתרגיל</h1><h2>איזו תשתית הייתם מזיזים,<br>ואיזו הנחיה הייתה נשברת?</h2><span class="tag">urban-correlation-lab.vercel.app</span>`),
};

await p.goto(`${BASE}/#/optimal`, { waitUntil: "load" });
await sleep(2500);
await setup();
for (const c of man) {
  const start = Date.now();
  timeline.push({ file: c.file, at: start - t0 });
  for (const part of c.parts) {
    const wait = part.at * 1000 - (Date.now() - start);
    if (wait > 0) await sleep(wait);
    const a = actions[`${c.scene}:${part.i}`];
    if (a) await a();
    await setup();
    await chip(c.scene === "intro" || c.scene === "end" ? null : c.scene);
    await sub(c.scene === "intro" ? "" : part.text);
    if (DRY) await p.screenshot({ path: `${DIR}/dry_${c.scene}_${part.i}.jpg`, type: "jpeg", quality: 60 });
  }
  await sleep(Math.max(0, c.dur * 1000 + 800 - (Date.now() - start)));
}
await sub("");
await sleep(2500);
fs.writeFileSync(`${DIR}/timeline.json`, JSON.stringify(timeline));
await ctx.close(); await b.close();
console.log("done", timeline.length);
