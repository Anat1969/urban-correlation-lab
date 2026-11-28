export type Route = "home" | "projects" | "model" | "knowledge" | "decisions";

const ROUTES: Route[] = ["home", "projects", "model", "knowledge", "decisions"];

// ניתוב לפי hash: אין תלות בספריית ניתוב בשלב זה.
export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\/?/, "") || "home";
  return (ROUTES as string[]).includes(name) ? (name as Route) : "home";
}
