import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { LandingFooter } from "./landing/LandingFooter";
import { LandingHeader } from "./landing/LandingHeader";
import "../styles/legal.css";

/**
 * Frame for the long-form pages (Terms, Privacy Policy, Support, Data
 * Deletion). Pages pass plain semantic markup — h1/h2/h3, p, ul, a — and
 * `src/styles/legal.css` sets it, scoped to `.legal-prose`. Do not reach for
 * Tailwind utilities here: the checked-in `index.css` holds only some of them.
 *
 * The skip link is the shell's own. `LandingHeader` renders one too, but with
 * `sectionPrefix="/"` it points at `/#main-content`, the landing page; legal.css
 * hides that one on these pages.
 */
export function LandingLegalShell({
  children,
}: {
  children: ReactNode;
}) {
  const { pathname, hash } = useLocation();

  // Arriving from another route keeps the old scroll position, so start at the
  // top — unless the URL names a section (/privacy-policy#data-retention), in
  // which case go there. The page is prerendered and then rendered again on the
  // client, which would otherwise lose the browser's own jump to the anchor.
  //
  // A hash that is not valid percent-encoding (`#%`) makes `decodeURIComponent`
  // throw. Uncaught in an effect, that unmounts the whole page, so a malformed
  // fragment is treated like an unknown one: start at the top.
  useEffect(() => {
    let target: HTMLElement | null = null;
    if (hash) {
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        target = null;
      }
    }
    if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <div className="d3-page d3-legal-page legal-page">
      <a className="legal-skip" href="#main-content">
        Skip to main content
      </a>
      <LandingHeader sectionPrefix="/" />
      <main id="main-content" className="legal-main" tabIndex={-1}>
        <div className="legal-prose">{children}</div>
      </main>
      <LandingFooter />
    </div>
  );
}
