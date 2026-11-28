import { describe, expect, it } from "vitest";
import { demoAnalysis, demoSite, formatMetric } from "./demo";

describe("נתוני דמה", () => {
  it("מסומנים כסינתטיים", () => {
    expect(demoSite.synthetic).toBe(true);
  });

  it("מדד null מוצג כאין נתון ולא כאפס", () => {
    const soil = demoAnalysis.metrics.find((m) => m.id === "soil_volume");
    expect(soil?.value).toBeNull();
    expect(formatMetric(soil?.value ?? null, soil?.unit ?? "")).toBe("אין נתון מאומת");
  });

  it("ממצא מסומן כהשערה ולא כמאומת", () => {
    expect(demoAnalysis.findings[0].status).toBe("hypothesis");
  });
});
