import { describe, expect, it } from "vitest";
import { parseRoute } from "./routes";

describe("ניתוב", () => {
  it("ברירת מחדל לבית", () => {
    expect(parseRoute("")).toBe("home");
    expect(parseRoute("#/")).toBe("home");
  });
  it("מסכים ידועים", () => {
    expect(parseRoute("#/projects")).toBe("projects");
    expect(parseRoute("#knowledge")).toBe("knowledge");
    expect(parseRoute("#/decisions")).toBe("decisions");
    expect(parseRoute("#/model")).toBe("model");
    expect(parseRoute("#/case")).toBe("case");
    expect(parseRoute("#/decide")).toBe("decide");
    expect(parseRoute("#/model1887")).toBe("model1887");
    expect(parseRoute("#/ideal")).toBe("ideal");
  });
  it("פרמטרים אחרי ? לא משנים את המסך", () => {
    expect(parseRoute("#/?layers=fire,land")).toBe("optimal");
    expect(parseRoute("#/optimal?layers=fire")).toBe("optimal");
    expect(parseRoute("#/ideal?x=1")).toBe("ideal");
  });
  it("נתיב לא ידוע חוזר לבית", () => {
    expect(parseRoute("#/nope")).toBe("home");
  });
});
