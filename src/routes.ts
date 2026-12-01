export type Route = "home" | "projects" | "model" | "knowledge" | "analysis" | "sources" | "case" | "decide" | "model1887" | "ideal" | "decisions";

const ROUTES: Route[] = ["home", "projects", "model", "knowledge", "analysis", "sources", "case", "decide", "model1887", "ideal", "decisions"];

// ניתוב לפי hash: אין תלות בספריית ניתוב בשלב זה.
export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\/?/, "").split("?")[0] || "home";
  return (ROUTES as string[]).includes(name) ? (name as Route) : "home";
}
