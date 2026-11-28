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
import { CaseNaot } from "./pages/CaseNaot";
import { CaseDecision } from "./pages/CaseDecision";
import { Model1887 } from "./pages/Model1887";
import { IdealInfra } from "./pages/IdealInfra";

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
      {route === "case" && <CaseNaot />}
      {route === "decide" && <CaseDecision />}
      {route === "model1887" && <Model1887 />}
      {route === "ideal" && <IdealInfra />}
      {route === "decisions" && <Decisions />}
    </Shell>
  );
}
