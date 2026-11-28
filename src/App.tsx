import { useEffect, useState } from "react";
import { Shell } from "./components/Shell";
import { parseRoute, type Route } from "./routes";
import { Home } from "./pages/Home";
import { Projects } from "./pages/Projects";
import { Model } from "./pages/Model";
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
      {route === "knowledge" && <Placeholder title="ידע" phase="שלב 03" />}
      {route === "decisions" && <Placeholder title="החלטות" phase="שלב 04" />}
    </Shell>
  );
}
