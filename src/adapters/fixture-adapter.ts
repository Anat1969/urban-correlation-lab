import fixture from "../../fixtures/source-fixture.json";
import type { SourceAdapter, SourceResult } from "./contract";

type Fixture = {
  synthetic: boolean;
  source: string;
  sourceVersion: string;
  projects: Record<string, { records: { externalId: string; kind: string; data: Record<string, unknown> }[] }>;
};

const data = fixture as Fixture;

export const fixtureAdapter: SourceAdapter = {
  id: "fixture-urban-plans",
  async fetchRecords(projectRef: string): Promise<SourceResult> {
    const project = data.projects[projectRef];
    if (!project) {
      return { ok: false, reason: "אין רשומה לפרויקט בנתוני הדמה", provenance: { source: data.source, mode: "fixture" } };
    }
    return {
      ok: true,
      records: project.records,
      provenance: { source: data.source, sourceVersion: data.sourceVersion, retrievedAt: new Date(0).toISOString(), mode: "fixture" },
    };
  },
};

// מתאם חי: חסום. אין כאן נקודת קצה, הרשאה או מפתח מאומתים. לא מחזיר נתונים מומצאים.
export const liveAdapter: SourceAdapter = {
  id: "live-urban-plans (blocked)",
  async fetchRecords(): Promise<SourceResult> {
    return {
      ok: false,
      reason: "חסום: אין נקודת קצה, הרשאה או אישור גישה למקור אמיתי",
      provenance: { source: "live-urban-plans", mode: "live" },
    };
  },
};
