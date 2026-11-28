// מנוע אירועים ומעקב, שלב 06. זיכרון בלבד: אין כאן תור עמיד. מסומן כדמה.

export type SourceEvent = { source: string; version: string; payload: string };
export type JobStatus = "ok" | "failed" | "dead";
export type JobResult = { jobId: string; status: JobStatus; attempts: number; affected: string[]; reason?: string };

const MAX_ATTEMPTS = 3;

// FNV-1a 32 סיביות, דטרמיניסטי ותלוי-סביבה-נפרד (בלי תלות ב-node:crypto).
function fnv1a(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function eventKey(e: SourceEvent): string {
  return fnv1a(`${e.source}|${e.version}|${e.payload}`);
}

// גרף תלות: graph[X] = רשימת מה ש-X תלוי בו. כשמשהו משתנה, מסמנים את כל מי שתלוי בו לבדיקה חוזרת.
export function affectedBy(graph: Record<string, string[]>, changed: string): string[] {
  const out = new Set<string>();
  const stack = [changed];
  while (stack.length) {
    const node = stack.pop()!;
    for (const [dependent, deps] of Object.entries(graph)) {
      if (deps.includes(node) && !out.has(dependent)) {
        out.add(dependent);
        stack.push(dependent);
      }
    }
  }
  return [...out].sort();
}

export class Engine {
  private seen = new Set<string>();
  readonly deadLetter: { key: string; reason: string }[] = [];
  readonly checkpoints: string[] = [];

  constructor(
    private graph: Record<string, string[]>,
    private run: (e: SourceEvent) => void,
  ) {}

  handle(e: SourceEvent): JobResult {
    const key = eventKey(e);
    if (this.seen.has(key)) {
      return { jobId: key, status: "ok", attempts: 0, affected: [], reason: "כפילות: לא עובד שוב" };
    }
    let lastError = "";
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        this.run(e);
        this.seen.add(key);
        this.checkpoints.push(key);
        return { jobId: key, status: "ok", attempts: attempt, affected: affectedBy(this.graph, e.source) };
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
    }
    this.deadLetter.push({ key, reason: lastError });
    // כשל לא מדווח כהצלחה, והתלויים לא מסומנים כמעודכנים
    return { jobId: key, status: "dead", attempts: MAX_ATTEMPTS, affected: [], reason: lastError };
  }
}

// תקציב ריצות ליום: מגביל עלות בלי תלות בספק
export function withinBudget(used: number, limit: number): boolean {
  return used < limit;
}
