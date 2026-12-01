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
    await page.goto(`${BASE}/#/`, { waitUntil: "domcontentloaded", timeout: 60000 });
    check(`בית הוא המודל האופטימלי (${width}px)`, (await page.locator("h1").first().textContent())?.includes("המודל האופטימלי") ?? false);
    await page.waitForTimeout(500);
    check(`המודל מציג קנבס (${width}px)`, (await page.locator("canvas").count()) >= 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`אין גלילה אופקית (${width}px)`, overflow === 0, `overflow=${overflow}`);
    const summary = (await page.locator("header p").first().textContent()) ?? "";
    const nums = summary.match(/(\d+) מתוך (\d+)/);
    check(`כל ההנחיות המרחביות מתקיימות (${width}px)`, !!nums && nums[1] === nums[2], summary);

    // כל כפתור משנה משהו על המסך
    await page.getByRole("button", { name: "כבאות", exact: true }).click();
    check(`בחירת תשתית פותחת פרטים (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "כבאות");
    await page.getByRole("button", { name: /רחבת הכיבוי תישאר פנויה/ }).click();
    check(`לחיצה על הנחיה מציגה את הבדיקה (${width}px)`, (await page.locator("aside").getByText("במודל:").count()) > 0);
    await page.locator("aside").getByRole("button", { name: "נוף", exact: true }).last().click();
    check(`בחירת שותפה מציגה שילוב (${width}px)`, (await page.locator("aside h2").first().textContent())?.includes("ונוף") ?? false);
    await page.getByRole("button", { name: "חתך רחוב" }).click();
    check(`חתך רחוב מוצג (${width}px)`, (await page.locator('svg[aria-label^="חתך רחוב"]').count()) === 1);
    await page.locator('svg [aria-label="קו ביוב, עומק 2.6 מ\'"]').click();
    check(`לחיצה על רכיב בחתך בוחרת אותו (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "ביוב");
    await page.getByRole("button", { name: "נקה בחירה" }).click();
    check(`ניקוי בחירה (${width}px)`, (await page.locator("text=בחרו תשתית, או לחצו על רכיב במודל.").count()) === 1);
    await page.getByRole("button", { name: "מבט כללי" }).click();
    await page.waitForTimeout(400);
    const box = await page.locator("canvas").boundingBox();
    await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.35);
    await page.waitForTimeout(300);
    check(`לחיצה על רכיב במודל התלת-ממדי בוחרת אותו (${width}px)`, (await page.locator("aside h2").count()) === 1);

    await page.goto(`${BASE}/#/model`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(500);
    check(`מודל מציג קנבס (${width}px)`, (await page.locator("canvas").count()) >= 1);

    await page.goto(`${BASE}/#/analysis`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.getByRole("tab", { name: "חלופה ב'" }).click();
    check(`חלופה ב' מוצגת (${width}px)`, (await page.locator("text=חפיפות עץ-מרתף").count()) > 0);

    await page.goto(`${BASE}/#/knowledge`, { waitUntil: "domcontentloaded", timeout: 60000 });
    check(`ידע מציג כרטיסים (${width}px)`, (await page.locator("text=כרטיסי ידע").count()) > 0);

    await page.goto(`${BASE}/#/decide`, { waitUntil: "domcontentloaded", timeout: 60000 });
    check(`מסך החלטה נטען (${width}px)`, (await page.locator("text=החלטה:").count()) > 0);
    await page.goto(`${BASE}/#/model1887`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(400);
    check(`מודל נאות ספיר תלת-ממדי נטען (${width}px)`, (await page.locator("canvas").count()) >= 1);
    await page.goto(`${BASE}/#/ideal`, { waitUntil: "domcontentloaded", timeout: 60000 });
    check(`מצב אידיאלי נטען (${width}px)`, (await page.locator("text=מצב אידיאלי של התשתיות").count()) > 0);
    await page.getByRole("button", { name: "תחום מים" }).click();
    await page.getByRole("link", { name: /הצג במודל האופטימלי/ }).click();
    await page.waitForTimeout(400);
    check(`מעבר מהקשרים אל המודל (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "מים");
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
