import { createRequire } from "node:module"; const require = createRequire(import.meta.url); const { chromium } = require("/opt/node22/lib/node_modules/playwright");
import fs from "node:fs";
const DIR = "/tmp/claude-0/video";
const BASE = process.env.BASE || "http://localhost:4173";
const script = JSON.parse(fs.readFileSync(`${DIR}/script.json`, "utf8"));
const man = JSON.parse(fs.readFileSync(`${DIR}/manifest.json`, "utf8"));
const W = 1280, H = 720;
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, recordVideo: { dir: `${DIR}/raw`, size: { width: 1920, height: 1080 } } });
const p = await ctx.newPage();
const t0 = Date.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const timeline = [];

const ensureOverlay = () => p.evaluate(() => {
  if (document.getElementById("vo-sub")) return;
  const st = document.createElement("style");
  st.textContent = `
  #vo-sub{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);max-width:1200px;background:rgba(17,17,17,.82);color:#fff;font:500 25px/1.45 Rubik,sans-serif;padding:12px 26px;direction:rtl;text-align:center;z-index:99999;box-shadow:0 4px 16px rgba(0,0,0,.3);transition:opacity .3s}
  #vo-chip{position:fixed;top:18px;right:18px;z-index:99999;background:#6d1a2b;color:#fff;font:700 22px Rubik,sans-serif;padding:10px 18px;direction:rtl;box-shadow:0 4px 12px rgba(0,0,0,.25)}
  #vo-chip small{display:block;font:500 17px Rubik,sans-serif;background:#fff1a8;color:#111;margin:8px -18px -10px;padding:6px 18px}
  #vo-card{position:fixed;inset:0;z-index:99998;background:#fbf8f2;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;font-family:Rubik,sans-serif;transition:opacity .6s}
  #vo-card h1{font-size:72px;color:#6d1a2b;margin:0 0 18px}
  #vo-card h2{font-size:34px;font-weight:500;color:#222;margin:0 0 30px;max-width:1100px;text-align:center;line-height:1.4}
  #vo-card .tag{background:#fff1a8;padding:8px 18px;font-size:24px}
  #vo-card .layers{display:flex;gap:10px;margin-top:40px}
  #vo-card .layers span{width:44px;height:10px}
  /* מצב סרטון: בלי פתיח ובלי הסבר המסך, והמודל גדול */
  main > section > header:first-child, [aria-label="הסבר המסך"]{display:none!important}
  .lg\\:grid-cols-\\[1\\.618fr_1fr\\]{grid-template-columns:2.4fr 1fr!important}
  .lg\\:h-\\[calc\\(100vh-250px\\)\\]{height:calc(100vh - 150px)!important}
  aside.lg\\:h-\\[calc\\(100vh-190px\\)\\]{height:calc(100vh - 80px)!important}
  .h-\\[58vh\\]{height:72vh!important}`;
  document.head.appendChild(st);
  const s = document.createElement("div"); s.id = "vo-sub"; s.style.opacity = "0"; document.body.appendChild(s);
  const c = document.createElement("div"); c.id = "vo-chip"; c.style.display = "none"; document.body.appendChild(c);
});
const sub = (t) => p.evaluate((t) => { const e = document.getElementById("vo-sub"); e.textContent = t; e.style.opacity = t ? "1" : "0"; }, t);
const chip = (title, key) => p.evaluate(([title, key]) => { const e = document.getElementById("vo-chip"); if (!title) { e.style.display = "none"; return; } e.style.display = "block"; e.innerHTML = `${title}<small>${key}</small>`; }, [title, key]);
const card = (html) => p.evaluate((html) => {
  let c = document.getElementById("vo-card");
  if (!html) { if (c) { c.style.opacity = "0"; setTimeout(() => c.remove(), 700); } return; }
  if (!c) { c = document.createElement("div"); c.id = "vo-card"; document.body.appendChild(c); }
  const colors = ["#6d1a2b","#a04a5c","#2f6b3a","#6a9a5b","#3a3a3a","#d7261e","#7a6a55","#5c5c5c","#3f8ac4","#1d5fa8","#5b3f8c","#c99400","#e07b00","#2a8a8a","#c0607a","#8a5a6a"];
  c.innerHTML = html + `<div class="layers">${colors.map((x) => `<span style="background:${x}"></span>`).join("")}</div>`;
  c.style.opacity = "1";
}, html);
const click = async (loc) => { try { await loc.first().click({ timeout: 4000 }); } catch (e) { console.log("click failed:", e.message.split("\n")[0]); } };
const btn = (name, exact = true) => p.getByRole("button", { name, exact });
const go = async (hash, y = 0) => { await p.evaluate((h) => (location.hash = h), hash); await sleep(1200); await ensureOverlay(); await p.evaluate((y) => window.scrollTo(0, y), y); };

// פעולה לכל משפט: [סצנה, מספר משפט] -> פעולה לפני שהמשפט מתחיל
const actions = {
  "intro:0": async () => { await card(`<h1>תשתיות בקורלציה</h1><h2>איך כל תשתית נותנת מענה לעצמה,<br>ובאותו זמן גם לתשתיות האחרות</h2><span class="tag">לסטודנטים בקורס תשתיות</span>`); },
  "model:0": async () => { await card(null); await p.evaluate(() => window.scrollTo(0, 0)); await sleep(500); await click(btn("הפעלה")); },
  "model:1": async () => { await click(btn("סיבוב ימינה")); },
  "model:2": async () => { await click(btn("סיבוב שמאלה")); await click(btn("סיבוב שמאלה")); },
  "graph:0": async () => { await go("#/ideal", 120); },
  "graph:1": async () => { await click(p.getByRole("button", { name: "תחום כבאות" })); },
  "graph:2": async () => { await p.getByRole("button", { name: "הסבר: ממשק חד-צדדי" }).first().hover().catch(() => {}); },
  "graph:3": async () => { await p.mouse.move(5, 5); },
  "fire:0": async () => { await go("#/?layers=fire,land", 0); },
  "fire:1": async () => { await click(p.getByRole("button", { name: /רחבת הכיבוי תישאר פנויה/ })); },
  "fire:2": async () => { await click(btn("קירוב")); },
  "fire:3": async () => { await click(btn("איפוס תצוגה")); await click(btn("אדריכלות")); await sleep(300); await click(p.getByRole("button", { name: /קירוי צל מעל המדרכה/ })); },
  "section:0": async () => { await click(btn("נקה בחירה")); await click(btn("חתך רחוב")); },
  "section:1": async () => { await click(btn("ביוב")); },
  "section:2": async () => { await click(p.locator("aside").getByRole("button", { name: "מים", exact: true }).last()); },
  "light:0": async () => { await click(btn("מבט כללי")); await click(btn("נקה בחירה")); await click(btn("תאורה")); },
  "light:1": async () => { await click(p.getByRole("button", { name: /עמודי תאורה ימוקמו כך שלא יחתכו/ })); },
  "light:2": async () => { await click(btn("תברואה")); },
  "ai:0": async () => { await click(btn("נקה בחירה")); await p.evaluate(() => window.scrollTo(0, 0)); },
  "ai:1": async () => { await p.evaluate(() => window.scrollTo(0, 0)); await click(btn("איפוס תצוגה")); },
  "ai:2": async () => { await click(btn("סיבוב ימינה")); },
  "ai:3": async () => { await click(btn("סיבוב ימינה")); },
  "tri:0": async () => { await go("#/ideal", 0); await click(p.getByRole("tab", { name: "שלשות" })); await sleep(600); await p.evaluate(() => window.scrollTo(0, 120)); },
  "tri:1": async () => { await click(btn("הבאה")); },
  "tri:2": async () => { await click(btn("הבאה")); },
  "end:0": async () => { await go("#/", 0); await click(btn("הפעלה")); },
  "end:2": async () => { await card(`<h1>שאלה לתרגיל</h1><h2>איזו תשתית אחת הייתם מזיזים במודל,<br>ואיזה מחיר היא תגבה מהשכבות האחרות?</h2><span class="tag">urban-correlation-lab.vercel.app</span>`); },
};

await p.goto(`${BASE}/#/`, { waitUntil: "load" });
await sleep(2500);
await ensureOverlay();
for (const s of script) {
  const clips = man.filter((m) => m.scene === s.id);
  await chip(s.id === "intro" || s.id === "end" ? null : s.title, s.key);
  for (const c of clips) {
    // הקול מתחיל יחד עם הפעולה, כדי שלא יהיו שתיקות בזמן שהדפדפן עובד
    const start = Date.now();
    timeline.push({ file: c.file, at: start - t0 });
    await sub(c.text).catch(() => {});
    const a = actions[`${s.id}:${c.i}`];
    if (a) await a();
    await ensureOverlay();
    if (!(s.id === "intro") && !(s.id === "end" && c.i === 2)) await chip(s.title, s.key);
    if (s.id === "intro" || (s.id === "end" && c.i === 2)) await chip(null);
    await sub(c.text);
    await sleep(Math.max(0, c.dur * 1000 + 450 - (Date.now() - start)));
  }
  await sleep(700);
}
await sub("");
await sleep(2500);
fs.writeFileSync(`${DIR}/timeline.json`, JSON.stringify(timeline));
const vpath = await p.video().path();
await ctx.close();
await b.close();
console.log("video", vpath, "timeline", timeline.length);
