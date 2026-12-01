import { createRequire } from "node:module"; const require = createRequire(import.meta.url); const { chromium } = require("/opt/node22/lib/node_modules/playwright");
import fs from "node:fs";
const DIR = "/tmp/claude-0/social";
const BASE = process.env.BASE || "http://localhost:4173";
const man = JSON.parse(fs.readFileSync("/tmp/claude-0/v2/manifest_social.json", "utf8"));
const W = 720, H = 1280;
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir: `${DIR}/raw`, size: { width: 720, height: 1280 } } });
const p = await ctx.newPage();
const t0 = Date.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const timeline = [];
const css = `
  #vo-sub{position:fixed;bottom:110px;left:24px;right:24px;background:rgba(17,17,17,.86);color:#fff;font:500 30px/1.5 Rubik,sans-serif;padding:18px 24px;direction:rtl;text-align:center;z-index:99999;transition:opacity .3s}
  #vo-card{position:fixed;inset:0;z-index:99998;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;font-family:Rubik,sans-serif;text-align:center;padding:30px;transition:opacity .7s}
  #vo-card.dark{background:radial-gradient(circle at 50% 70%,#3a0f19 0%,#16070b 70%);color:#fff}
  #vo-card.light{background:#fbf8f2;color:#111}
  #vo-card .big{font-size:62px;font-weight:700;line-height:1.35}
  #vo-card h1{font-size:72px;color:#6d1a2b;margin:0 0 14px}
  #vo-card p{font-size:38px;line-height:1.5;margin:0 0 22px}
  #vo-card .url{background:#fff1a8;padding:8px 14px;font-size:28px;color:#111}
  #vo-card .layers{display:flex;gap:6px;margin-top:30px}
  #vo-card .layers span{width:26px;height:76px;animation:up 1.6s ease-in-out infinite alternate}
  @keyframes up{from{transform:scaleY(.4)}to{transform:scaleY(1)}}
  main > section > header:first-child,[aria-label="הסבר המסך"],[role="toolbar"],main p.text-xs{display:none!important}
  .h-\\[52vh\\]{height:calc(100vh - 80px)!important}`;
const setup = () => p.evaluate((css) => {
  if (document.getElementById("vo-sub")) return;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const s = document.createElement("div"); s.id = "vo-sub"; s.style.opacity = "0"; document.body.appendChild(s);
}, css);
// כל משפט בשורה משלו, עד הנקודה
const sub = (t) => p.evaluate((t) => { const e = document.getElementById("vo-sub"); e.innerHTML = t.split(/(?<=\.)\s+/).map((x) => `<div>${x}</div>`).join(""); e.style.opacity = t ? "1" : "0"; }, t);
const card = (cls, html) => p.evaluate(([cls, html]) => {
  let c = document.getElementById("vo-card");
  if (!html) { if (c) { c.style.opacity = "0"; setTimeout(() => c.remove(), 800); } return; }
  if (!c) { c = document.createElement("div"); c.id = "vo-card"; document.body.appendChild(c); }
  const colors = ["#6d1a2b","#a04a5c","#2f6b3a","#6a9a5b","#3a3a3a","#d7261e","#7a6a55","#5c5c5c","#3f8ac4","#1d5fa8","#5b3f8c","#c99400","#e07b00","#2a8a8a","#c0607a","#8a5a6a"];
  c.className = cls; c.innerHTML = html + `<div class="layers">${colors.map((x, i) => `<span style="background:${x};animation-delay:${i * 0.1}s"></span>`).join("")}</div>`; c.style.opacity = "1";
}, [cls, html]);
// לחיצה דרך ה-DOM, בלי גלילה, כדי שהמודל יישאר במסגרת
const press = (text, starts = false) => p.evaluate(([text, starts]) => {
  const bs = [...document.querySelectorAll("button")];
  const b = bs.find((x) => { const t = (x.getAttribute("aria-label") || x.textContent || "").trim(); return starts ? t.startsWith(text) : t === text; });
  if (b) b.click(); else console.log("missing", text);
  window.scrollTo(0, 0);
}, [text, starts]);
const rotate = async (n, deg) => { for (let i = 0; i < n; i++) { await press(deg > 0 ? "סיבוב שמאלה" : "סיבוב ימינה"); await sleep(250); } };

const actions = {
  s1: async (t) => { await card("dark", `<div class="big">${t}</div>`); },
  s2: async () => { await card("dark", null); await press("הפעלה"); await press("מים"); },
  s3: async () => { await press("נקה בחירה"); await rotate(1, -30); },
  s4: async () => { await press("כבאות"); await sleep(200); await press("רחבת הכיבוי תישאר", true); },
  s5: async () => { await press("נקה בחירה"); await press("ביוב"); await rotate(1, 30); },
  s6: async () => { await press("נקה בחירה"); await press("מידע על המודל"); await rotate(1, -30); },
  s7: async () => { await rotate(1, -30); },
  s8: async (t) => { await card("light", `<h1>תשתיות בקורלציה</h1><p>רחוב אחד.<br>16 מערכות.<br>תכנון אחד.</p><span class="url">urban-correlation-lab.vercel.app</span>`); },
};

await p.goto(`${BASE}/#/optimal`, { waitUntil: "load" });
await setup();
await card("dark", `<div class="big" style="opacity:.0">.</div>`);
await sleep(2500);
await p.evaluate(() => window.scrollTo(0, 0));
for (const c of man) {
  const start = Date.now();
  timeline.push({ file: c.file, at: start - t0 });
  const a = actions[c.scene];
  if (a) await a(c.text);
  await sub(c.scene === "s1" || c.scene === "s8" ? "" : c.text);
  await sleep(Math.max(0, c.dur * 1000 + 700 - (Date.now() - start)));
}
await sleep(2200);
fs.writeFileSync(`${DIR}/timeline.json`, JSON.stringify(timeline));
await ctx.close(); await b.close();
console.log("done", timeline.length);
