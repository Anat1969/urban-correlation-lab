// חיבור לחוקי ההתנהגות מהריפו ChokTarbut-GH. הנתונים מיובאים ב-tools/import-chok-laws.mjs.
// כל חוק הוא טענה של מקור. לא אימתנו אותו בעצמנו: סטטוס האימות מופיע במסך.
import data from "./chok-laws.json";

export type ChokLaw = {
  id: string;
  name: string;
  nameEn: string | null;
  domain: string[];
  definition: string;
  mechanism: string;
  evidenceStrength: number;
  correlations: string[];
  source: string;
  sourceRepo: string;
  sourceCommit: string;
};

export const CHOK_LAWS = (data as { count: number; laws: ChokLaw[] }).laws;

export function lawsByDomain(): Record<string, ChokLaw[]> {
  const out: Record<string, ChokLaw[]> = {};
  for (const law of CHOK_LAWS) {
    for (const d of law.domain) (out[d] ??= []).push(law);
  }
  return out;
}
