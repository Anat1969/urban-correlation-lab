import { describe, expect, it } from "vitest";
import { Engine, affectedBy, withinBudget, type SourceEvent } from "./events";

const graph: Record<string, string[]> = { analysis: ["metrics"], opinion: ["analysis"], metrics: [] };

describe("מנוע אירועים", () => {
  it("תלויות עוברות לשרשרת", () => {
    expect(affectedBy(graph, "metrics")).toEqual(["analysis", "opinion"]);
  });
  it("אירוע כפול מעובד פעם אחת", () => {
    let runs = 0;
    const e = new Engine(graph, () => { runs++; });
    const ev: SourceEvent = { source: "metrics", version: "1", payload: "x" };
    e.handle(ev);
    const second = e.handle(ev);
    expect(runs).toBe(1);
    expect(second.attempts).toBe(0);
  });
  it("כשל חוזר נכנס ל-dead letter ולא מסומן כהצלחה", () => {
    const e = new Engine(graph, () => { throw new Error("שגיאה דמה"); });
    const r = e.handle({ source: "metrics", version: "2", payload: "y" });
    expect(r.status).toBe("dead");
    expect(r.affected).toEqual([]);
    expect(e.deadLetter.length).toBe(1);
  });
  it("תקציב חוסם מעבר למכסה", () => {
    expect(withinBudget(9, 10)).toBe(true);
    expect(withinBudget(10, 10)).toBe(false);
  });
});
