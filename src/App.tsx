import { useEffect, useState } from "react";
import { DiagnosticsPage } from "./pages/DiagnosticsPage";
import { TryItPage } from "./pages/TryItPage";

// Hash routes, because GitHub Pages can't rewrite paths for a single-page app.
const routes = {
  "/": { label: "Try it", render: () => <TryItPage /> },
  "/check": { label: "College machine check", render: () => <DiagnosticsPage /> },
} as const;
type Path = keyof typeof routes;

function currentPath(): Path {
  const path = location.hash.replace(/^#/, "") || "/";
  return path in routes ? (path as Path) : "/";
}

export function App() {
  const [path, setPath] = useState<Path>(currentPath);

  useEffect(() => {
    const onHash = () => setPath(currentPath());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <h1>Unit 2 Revision</h1>
        <span className="badge">Proof of concept</span>
        <nav aria-label="Main">
          {Object.entries(routes).map(([to, route]) => (
            <a key={to} href={`#${to}`} aria-current={to === path ? "page" : undefined}>
              {route.label}
            </a>
          ))}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        {routes[path].render()}
      </main>
    </>
  );
}
