// בדיקת קבלה מקצה לקצה על הבנייה (preview). מניחה שהשרת רץ על BASE_URL.
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const failures = [];
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ": " + detail : ""}`);
  if (!ok) failures.push(name);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/#/`, { waitUntil: "networkidle" });
    check(`בית נטען (${width}px)`, (await page.locator("h1").first().textContent())?.includes("תשתיות שעובדות") ?? false);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`אין גלילה אופקית (${width}px)`, overflow === 0, `overflow=${overflow}`);

    await page.goto(`${BASE}/#/model`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    check(`מודל מציג קנבס (${width}px)`, (await page.locator("canvas").count()) >= 1);

    await page.goto(`${BASE}/#/analysis`, { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: "חלופה ב'" }).click();
    check(`חלופה ב' מוצגת (${width}px)`, (await page.locator("text=חפיפות עץ-מרתף").count()) > 0);

    await page.goto(`${BASE}/#/knowledge`, { waitUntil: "networkidle" });
    check(`ידע מציג כרטיסים (${width}px)`, (await page.locator("text=כרטיסי ידע").count()) > 0);

    await page.goto(`${BASE}/#/decide`, { waitUntil: "networkidle" });
    check(`מסך החלטה נטען (${width}px)`, (await page.locator("text=החלטה:").count()) > 0);
    await page.goto(`${BASE}/#/model1887`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    check(`מודל נאות ספיר תלת-ממדי נטען (${width}px)`, (await page.locator("canvas").count()) >= 1);
    await page.goto(`${BASE}/#/ideal`, { waitUntil: "networkidle" });
    check(`מצב אידיאלי נטען (${width}px)`, (await page.locator("text=מצב אידיאלי של התשתיות").count()) > 0);
    check(`אין שגיאות דפדפן (${width}px)`, errors.length === 0, errors.join(" | "));
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(`נכשלו ${failures.length} בדיקות`);
  process.exit(1);
}
console.log("כל בדיקות הקבלה עברו");
