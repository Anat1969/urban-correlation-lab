import { describe, expect, it } from "vitest";
import { DOMAINS, buildEdges, narrate, resolve, triangles } from "./infra";

describe("תשתיות", () => {
  it("16 תחומים לפי המסמך", () => expect(DOMAINS.length).toBe(16));
  it("לכל תחום לפחות שאלה אחת לבדיקה וממשק אחד", () => {
    for (const d of DOMAINS) {
      expect(d.checks.length).toBeGreaterThan(0);
      expect(d.declares.length).toBeGreaterThan(0);
    }
  });
  it("כל קשר מסומן כהדדי או חד-צדדי, ואין קשר עצמי", () => {
    const edges = buildEdges();
    expect(edges.length).toBeGreaterThan(0);
    for (const e of edges) {
      expect(["שניהם", "אחד"]).toContain(e.declaredBy);
      expect(e.a).not.toBe(e.b);
    }
  });
  it("ניקוז ונגר ונוף מוצהרים כשכנים (נגר)", () => {
    const edges = buildEdges();
    const hit = edges.find((e) => [e.a, e.b].sort().join("|") === ["drain", "land"].sort().join("|"));
    expect(hit).toBeDefined();
  });
  it("כינוי נגר ממופה לניקוז", () => expect(resolve("נגר")).toBe("drain"));
  it("משולשים: כל שלשה מוצהרת בכל שלושת הקשרים", () => {
    const edges = buildEdges();
    const tris = triangles(edges);
    for (const [a, b, c] of tris) {
      const has = (x: string, y: string) => edges.some((e) => (e.a === x && e.b === y) || (e.a === y && e.b === x));
      expect(has(a, b) && has(b, c) && has(a, c)).toBe(true);
    }
  });
  it("סיפור לזוג ולשלשה לא ריק", () => {
    const edges = buildEdges();
    expect(narrate(["drain", "land"], edges).length).toBeGreaterThan(10);
    const t = triangles(edges)[0];
    if (t) expect(narrate(t, edges)).toContain("השערה");
  });
});
