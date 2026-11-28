# שלב 00: מיפוי סביבת העבודה

## מצב הריפו (נמדד, 28.11.2026)
1. הריפו `Anat1969/urban-correlation-lab` ריק: אין commits ואין branches. GitHub מחזיר 409 "Git Repository is empty".
2. לא קיימים בריפו: `CLAUDE.md`, `AGENTS.md`, `START_HERE.md`, קובצי חזון, אפיון, ארכיטקטורה, עיצוב, ידע מקצועי ושלבי פיתוח.
3. לכן לא ניתן לבצע את ההנחיה "קרא את CLAUDE.md, AGENTS.md ו-START_HERE.md". זו עובדה, לא הנחה.

## מה נמצא סביבה
1. Claude-GH (`Anat1969/Claude-GH`): מקור הכללים הקבועים. נקרא: `context/CORE.md` (הליבה ומפת ניתוב). נשארו לקריאה: `context/INDEX.md`, `rules/*`, `docs/token-economy.md`.
2. AppOfApp-GH: מקור הרכיב המשותף `<app-cover>` ומערכת הדפים (לפי הליבה). לא נבדק עדיין לעומק.
3. aoa_apps: רישום האפליקציות (לפי הליבה). לא נמצא בגישה הנוכחית.
4. כ-120 ריפואים נוספים בחשבון (Kniyot-GH, Shchuna360-GH, Tzuna-GH, DeshbordClali-GH, DESHBORD-GH, DrawingToD3-GH ועוד). לא נבדקו בשלב זה.
5. Google Drive: תיקיית "Claude-GH תור כללים" לפי הליבה. לא נקראה בשלב זה.

## פערים
1. תוכן הריפו המרכזי חסר לחלוטין. זה החסם הראשון.
2. אין עדיין שום מסמך חזון או אפיון בזמינות. שלב 00 מתחיל מאפס מבחינת תוכן.
3. הכללים הקבועים (`rules/`) והמפה (`context/`) זמינים דרך Claude-GH, אבל לא נקראו במלואם.

## ארכיטקטורה מוצעת לשלב הבא (הצעה, לא הוחלט)
1. שכבת מסמכים בריפו: `CLAUDE.md` (הכללים של הפרויקט), `docs/vision.md`, `docs/spec.md`, `docs/architecture.md`, `docs/progress.md`, `docs/decisions.md`.
2. שימוש חוזר: לחבר ל-Claude-GH ול-AppOfApp-GH דרך קבצים מקומיים ולא דרך העתקה.
3. לא לבנות מודולים חדשים לפני שמוגדר החזון.
