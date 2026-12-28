import { About } from "@/components/about";
import { Paw } from "@/components/paw";
import { ServiceList } from "@/components/service-list";
import { Terminal } from "@/components/terminal";

// Rendered for each request, because the services tab comes from Kitsune.
// The list itself is kept for a minute: see `listPublicServices`.
export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Terminal
      home={
        <>
          <Paw />
          <div className="logotype">
            <span className="paw-part">Paw</span>
            <span className="node-part">Node</span>
          </div>
          <div className="tagline">{"// Begin Fuzzy Infrastructure"}</div>
          <nav className="links" aria-label="Panels">
            <a href="https://kitsune.pawnode.co" target="_blank" rel="noopener">
              kitsune
            </a>
            <span className="sep" aria-hidden="true">
              |
            </span>
            <a href="https://inari.pawnode.co" target="_blank" rel="noopener">
              inari
            </a>
          </nav>
        </>
      }
      services={<ServiceList />}
      about={<About />}
    />
  );
}
