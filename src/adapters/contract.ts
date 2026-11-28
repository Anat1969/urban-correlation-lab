// חוזה מקור נתונים לקריאה בלבד (docs/08). כל מתאם חייב להחזיר provenance.
export type Provenance = {
  source: string;
  sourceVersion: string;
  retrievedAt: string;
  mode: "fixture" | "live";
};

export type SourceRecord = {
  externalId: string;
  kind: string;
  data: Record<string, unknown>;
};

export type SourceResult =
  | { ok: true; records: SourceRecord[]; provenance: Provenance }
  | { ok: false; reason: string; provenance: Pick<Provenance, "source" | "mode"> };

export interface SourceAdapter {
  readonly id: string;
  fetchRecords(projectRef: string): Promise<SourceResult>;
}
