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
    check(`כריכה: כותרת, חזון, בעיה ופתרון (${width}px)`, (await page.locator("h1", { hasText: "תשתיות בקורלציה" }).count()) === 1 && (await page.getByText("הפתרון", { exact: true }).count()) === 1);
    check(`כריכה: סרטון (${width}px)`, (await page.locator('video[src="/media/short.mp4"]').count()) === 1);
    const ovf = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`כריכה: בלי גלילה אופקית (${width}px)`, ovf === 0, `overflow=${ovf}`);
    await page.waitForSelector("ai-menu .logo", { timeout: 15000 }).catch(() => {});
    check(`כריכה: כפתור הלוגו A&I (${width}px)`, await page.locator("ai-menu .logo").first().isVisible());
    await page.getByRole("link", { name: "כניסה לאפליקציה" }).click();
    await page.waitForTimeout(300);
    await page.waitForSelector("header ai-menu .logo", { timeout: 15000 }).catch(() => {});
    check(`A&I logo button in the top bar (${width}px)`, await page.locator("header ai-menu .logo").first().isVisible());
    const ovfMenu = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`סרגל עם הלוגו בלי גלילה אופקית (${width}px)`, ovfMenu === 0, `overflow=${ovfMenu}`);
    await page.getByRole("link", { name: /תשתיות בקורלציה/ }).first().click();
    check(`הלוגו מחזיר לכריכה (${width}px)`, (await page.getByRole("link", { name: "כניסה לאפליקציה" }).count()) === 1);
    await page.getByRole("link", { name: "כניסה לאפליקציה" }).click();
    await page.waitForTimeout(300);
    check(`בית הוא המודל האופטימלי (${width}px)`, (await page.locator("h1").first().textContent())?.includes("המודל האופטימלי") ?? false);
    await page.waitForTimeout(500);
    check(`המודל מציג קנבס (${width}px)`, (await page.locator("canvas").count()) >= 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`אין גלילה אופקית (${width}px)`, overflow === 0, `overflow=${overflow}`);
    const summary = (await page.locator("header p").first().textContent()) ?? "";
    const nums = summary.match(/(\d+) מתוך (\d+)/);
    check(`כל ההנחיות המרחביות מתקיימות (${width}px)`, !!nums && nums[1] === nums[2], summary);

    // המודל התלת-ממדי: תוויות, ריחוף, הפעלה, פקדים
    await page.waitForTimeout(800);
    const shownLabels = await page.evaluate(() => [...document.querySelectorAll(".scene-label")].filter((e) => getComputedStyle(e).display !== "none").length);
    check(`תוויות על המודל (${width}px)`, shownLabels >= 5, `labels=${shownLabels}`);
    const cv = await page.locator("canvas").first().boundingBox();
    let tip = "";
    for (const [fx, fy] of [[0.45, 0.3], [0.5, 0.45], [0.4, 0.55], [0.6, 0.4], [0.5, 0.65], [0.3, 0.5]]) {
      await page.mouse.move(cv.x + cv.width * fx, cv.y + cv.height * fy);
      await page.waitForTimeout(250);
      tip = (await page.getByRole("tooltip").first().textContent({ timeout: 500 }).catch(() => "")) ?? "";
      if (tip.includes("שכבה:")) break;
    }
    check(`ריחוף על רכיב מציג הסבר (${width}px)`, tip.includes("שכבה:"));
    await page.mouse.move(1, 1);
    await page.getByRole("button", { name: "הפעלה" }).click();
    check(`הפעלה עוברת לעצירה (${width}px)`, (await page.getByRole("button", { name: "עצירה" }).count()) === 1);
    await page.getByRole("button", { name: "עצירה" }).click();
    for (const name of ["סיבוב ימינה", "סיבוב שמאלה", "קירוב", "הרחקה", "איפוס תצוגה"]) await page.getByRole("button", { name, exact: true }).click();
    await page.getByRole("button", { name: "מסך מלא", exact: true }).click();
    await page.waitForTimeout(400);
    const inFs = (await page.getByRole("button", { name: "יציאה ממסך מלא" }).count()) === 1;
    check(`מסך מלא נפתח ונסגר (${width}px)`, inFs);
    if (inFs) await page.getByRole("button", { name: "יציאה ממסך מלא" }).click();
    await page.waitForTimeout(400);
    check(`פקדי ניווט ליד המודל (${width}px)`, (await page.getByRole("toolbar", { name: "פקדי המודל" }).count()) === 1);
    if ((await page.getByRole("button", { name: "מידע על המודל" }).count()) > 0) await page.getByRole("button", { name: "מידע על המודל" }).click();
    await page.getByRole("button", { name: "מתחת לקרקע" }).click();
    check(`מתחת לקרקע מוצג במידע על המודל (${width}px)`, (await page.getByText("הקרקע שקופה").count()) === 1);
    await page.getByRole("button", { name: "מתחת לקרקע" }).click();

    // כל כפתור משנה משהו על המסך
    await page.getByRole("button", { name: "כבאות", exact: true }).click();
    check(`בחירת תשתית פותחת פרטים (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "כבאות");
    await page.getByRole("button", { name: /רחבת הכיבוי תישאר פנויה/ }).click();
    check(`לחיצה על הנחיה מציגה את הבדיקה (${width}px)`, (await page.locator("aside").getByText("במודל:").count()) > 0);
    await page.locator("aside").getByRole("button", { name: "נוף", exact: true }).last().click();
    check(`בחירת שותפה מציגה שילוב (${width}px)`, (await page.locator("aside h2").first().textContent())?.includes("ונוף") ?? false);
    await page.getByRole("button", { name: "חתך רחוב", exact: true }).click();
    check(`חתך רחוב מוצג (${width}px)`, (await page.locator('svg[aria-label^="חתך רחוב"]').count()) === 1);
    await page.locator('svg [aria-label="קו ביוב, עומק 2.6 מ\'"]').click();
    check(`לחיצה על רכיב בחתך בוחרת אותו (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "ביוב");
    await page.getByRole("button", { name: "נקה בחירה", exact: true }).click();
    check(`ניקוי בחירה (${width}px)`, (await page.locator("text=בחרו תשתית, או לחצו על רכיב במודל.").count()) === 1);
    await page.getByRole("button", { name: "מבט כללי", exact: true }).click();
    await page.waitForTimeout(400);
    const box = await page.locator("canvas").boundingBox();
    // מחפשים נקודה שיש בה רכיב (הריחוף מציג הסבר), ולוחצים עליה
    let target = null;
    for (const [fx, fy] of [[0.5, 0.35], [0.4, 0.4], [0.55, 0.5], [0.3, 0.5], [0.6, 0.3], [0.5, 0.6]]) {
      await page.mouse.move(box.x + box.width * fx, box.y + box.height * fy);
      await page.waitForTimeout(150);
      if ((await page.getByRole("tooltip").count()) > 0) { target = [fx, fy]; break; }
    }
    if (target) await page.mouse.click(box.x + box.width * target[0], box.y + box.height * target[1]);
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
    check(`דף הקשרים נטען (${width}px)`, (await page.locator("h1", { hasText: "הקשרים בין התשתיות" }).count()) === 1);
    check(`הסבר מסך: מה רואים, מה עושים, מה לומדים (${width}px)`, (await page.locator('[aria-label="הסבר המסך"]').count()) === 1);
    const helpBtn = page.getByRole("button", { name: "הסבר: ממשק חד-צדדי" }).first();
    await helpBtn.click();
    check(`סימן שאלה מסביר ממשק חד-צדדי (${width}px)`, ((await page.getByRole("tooltip").textContent()) ?? "").includes("רק שכבה אחת"));
    await page.keyboard.press("Escape");
    // שכבת העקרונות המנחים
    await page.getByRole("button", { name: /^נגישות/ }).click();
    check(`עיקרון מנחה מסמן מסגרת על הגרף (${width}px)`, (await page.locator('polygon[aria-label="מסגרת: נגישות"]').count()) === 1);
    const figs = (await page.locator('aside dl[aria-label="נתונים"]').first().textContent()) ?? "";
    check(`כרטיס העיקרון: 7 שכבות ומעמד אימות למקור (${width}px)`, figs.includes("7") && (await page.locator("aside").getByText("אומת", { exact: true }).count()) >= 1);
    const slots = await page.locator("aside h3").allTextContents();
    check(`סדר קבוע בפאנל: המחשה, שאלה, הנחיות, מקור (${width}px)`, ["המחשה", "שאלה לתכנית", "הנחיות", "מקור ורמת ידע"].every((t, i, arr) => { const k = slots.findIndex((x) => x.startsWith(t)); return k >= 0 && (i === 0 || k > slots.findIndex((x) => x.startsWith(arr[i - 1]))); }), slots.join(" | "));
    check(`חיצי כיוון השפעה על הגרף (${width}px)`, (await page.locator('svg path[aria-label*=" אל "]').count()) >= 5);
    await page.getByRole("tab", { name: "עקרונות מנחים" }).click();
    await page.getByRole("button", { name: /ניהול מחזור חיים/ }).first().click();
    check(`מטריצת העקרונות פותחת עיקרון (${width}px)`, (await page.locator("aside h2", { hasText: "ניהול מחזור חיים" }).count()) === 1);
    await page.getByRole("tab", { name: "טבלה" }).click();
    await page.getByRole("button", { name: /^כבאות: ההנחיות של השכבה/ }).click();
    check(`תא באלכסון פותח את הנחיות השכבה (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "כבאות");
    await page.getByRole("tab", { name: "שלשות" }).click();
    check(`שלשה מוצגת על המסך עם מודל (${width}px)`, (await page.locator('svg[aria-label^="משולש"]').count()) === 1 && (await page.locator("canvas").count()) >= 1);
    const firstTri = await page.locator('svg[aria-label^="משולש"]').getAttribute("aria-label");
    await page.getByRole("button", { name: "הבאה" }).click();
    check(`מעבר לשלשה הבאה (${width}px)`, (await page.locator('svg[aria-label^="משולש"]').getAttribute("aria-label")) !== firstTri);
    await page.getByRole("tab", { name: "גרף" }).click();
    await page.getByRole("button", { name: "תחום מים" }).click();
    await page.getByRole("link", { name: /הצג במודל האופטימלי/ }).click();
    await page.waitForTimeout(400);
    check(`מעבר מהקשרים אל המודל (${width}px)`, (await page.locator("aside h2").first().textContent())?.trim() === "מים");
    check(`אין שגיאות דפדפן (${width}px)`, errors.length === 0, errors.join(" | "));
    await page.close();
  }
  // הגדלת תצוגה של Windows (125%): הקנבס לא גדל בלולאה
  const hi = await browser.newPage({ viewport: { width: 1536, height: 760 }, deviceScaleFactor: 1.25 });
  await hi.goto(`${BASE}/#/optimal`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await hi.waitForTimeout(1500);
  const cb = await hi.locator("canvas").boundingBox();
  const hs = await hi.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("קנבס יציב בהגדלת תצוגה 125%", !!cb && cb.width < 1536 && hs === 0, `width=${cb?.width} overflow=${hs}`);
  await hi.close();
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(`נכשלו ${failures.length} בדיקות`);
  process.exit(1);
}
console.log("כל בדיקות הקבלה עברו");
