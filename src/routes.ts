export type Route = "home" | "projects" | "model" | "knowledge" | "analysis" | "sources" | "case" | "decide" | "model1887" | "ideal" | "decisions" | "optimal";

const ROUTES: Route[] = ["home", "projects", "model", "knowledge", "analysis", "sources", "case", "decide", "model1887", "ideal", "decisions", "optimal"];

// ניתוב לפי hash: אין תלות בספריית ניתוב בשלב זה.
export function parseRoute(hash: string): Route {
  const [path, query = ""] = hash.replace(/^#\/?/, "").split("?");
  // קישורים ישנים לבית עם שכבות (#/?layers=...) נפתחים במודל
  const name = path || (query.includes("layers=") ? "optimal" : "home");
  return (ROUTES as string[]).includes(name) ? (name as Route) : "home";
}
