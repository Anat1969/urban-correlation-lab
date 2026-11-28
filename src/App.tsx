import { useEffect, useState } from "react";
import { Shell } from "./components/Shell";
import { parseRoute, type Route } from "./routes";
import { Home } from "./pages/Home";
import { Projects } from "./pages/Projects";
import { Model } from "./pages/Model";
import { Knowledge } from "./pages/Knowledge";
import { Analysis } from "./pages/Analysis";
import { Sources } from "./pages/Sources";
import { Decisions } from "./pages/Decisions";
import { Placeholder } from "./pages/Placeholder";

function currentRoute(): Route {
  return parseRoute(window.location.hash);
}

export function App() {
  const [route, setRoute] = useState<Route>(currentRoute);

  useEffect(() => {
    const onChange = () => setRoute(currentRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return (
    <Shell route={route}>
      {route === "home" && <Home />}
      {route === "projects" && <Projects />}
      {route === "model" && <Model />}
      {route === "knowledge" && <Knowledge />}
      {route === "analysis" && <Analysis />}
      {route === "sources" && <Sources />}
      {route === "decisions" && <Decisions />}
    </Shell>
  );
}
