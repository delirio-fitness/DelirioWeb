import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { brand, calls, legalNav } from "../content";
import { AppStoreLink } from "./landing/AppStoreLink";
import "../styles/legal.css";

/**
 * Frame for the long-form pages (Terms, Privacy Policy, Support, Data
 * Deletion). Pages pass plain semantic markup — h1/h2/h3, p, ul, a — and
 * `src/styles/legal.css` sets it, scoped to `.legal-prose`. Do not reach for
 * Tailwind utilities here: the checked-in `index.css` holds only some of them.
 *
 * The header and footer are the shell's own and deliberately neutral, so these
 * pages look right whichever landing design (`src/variants`) is the default and
 * borrow nothing from any of them: the brand mark linking home, the legal
 * links, the contact address, and one download link.
 *
 * That download link is load-bearing: the privacy policy says the website
 * records "that a download link was chosen", and it must go through
 * `AppStoreLink` like every other store link on the site.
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

  const current = pathname.replace(/\/+$/, "") || "/";

  return (
    <div className="legal-page">
      <a className="legal-skip" href="#main-content">
        {calls.skipToContent}
      </a>
      <header className="legal-header">
        <div className="legal-bar">
          <Link className="legal-home" to="/" aria-label={`${brand.name} home`}>
            <span className="legal-wordmark" aria-hidden="true" />
          </Link>
          <AppStoreLink className="legal-download">{calls.download}</AppStoreLink>
        </div>
      </header>
      <main id="main-content" className="legal-main" tabIndex={-1}>
        <div className="legal-prose">{children}</div>
      </main>
      <footer className="legal-footer">
        <div className="legal-bar legal-footer-inner">
          <span className="legal-wordmark legal-wordmark--footer" role="img" aria-label={brand.name} />
          <nav className="legal-footer-nav" aria-label="Site information">
            <ul>
              <li>
                <Link to="/">Home</Link>
              </li>
              {legalNav.map(({ label, href }) => (
                <li key={href}>
                  <Link to={href} aria-current={current === href ? "page" : undefined}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="legal-footer-contact">
            <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>
          </p>
          <p className="legal-footer-copy">
            © {new Date().getFullYear()} {brand.name}
          </p>
        </div>
      </footer>
    </div>
  );
}
