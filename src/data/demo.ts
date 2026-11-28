// נתוני דמה סינתטיים בלבד. אין בהם נתון עירוני מאומת.
import siteJson from "../../examples/demo-site.json";
import analysisJson from "../../examples/demo-analysis.json";

export type DemoSite = {
  synthetic: boolean;
  units: string;
  coordinateSystem: string;
  objects: { id: string; kind: string }[];
};

export type DemoAnalysis = {
  projectId: string;
  revisionId: string;
  scenario: string;
  findings: { id: string; statement: string; status: string }[];
  metrics: { id: string; value: number | null; unit: string; status: string }[];
};

export const demoSite = siteJson as DemoSite;
export const demoAnalysis = analysisJson as DemoAnalysis;

// מדד עם ערך null מוצג כ"אין נתון", לא כאפס.
export function formatMetric(value: number | null, unit: string): string {
  return value === null ? "אין נתון מאומת" : `${value} ${unit}`;
}
