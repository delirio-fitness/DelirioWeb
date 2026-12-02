import { Link } from 'react-router-dom';
import { AppStoreBadge } from './AppStoreBadge';
import { Logo } from '../logo';
import { footerNav, legalNav, positioning, requirements, type NavLink } from '../../content';

/**
 * `sectionPrefix` is `/` on the legal pages, where a bare `#pricing` would go
 * nowhere, and `''` on the landing page itself. The download slot needs no such
 * handling — it leaves the site entirely.
 */
export function LandingFooter({ sectionPrefix = '/' }: { sectionPrefix?: '' | '/' }) {
  return (
    <footer className="d3-footer">
      <div className="d3-footer-feature">
        <div className="d3-footer-copy">
          <h2>{positioning.headlines.readyWhenYouAre.toUpperCase()}</h2>
          <p>{positioning.statement} {positioning.closingLine}</p>
        </div>
        <div className="d3-app-card">
          <div className="d3-app-copy">
            <small>{requirements.summary}</small>
            <b>DOWNLOAD NOW ON THE APP STORE</b>
          </div>
          <div className="d3-app-download">
            <div className="d3-app-icon" aria-hidden="true">
              <Logo color="white" width="72" height="100" />
            </div>
            <AppStoreBadge className="d3-footer-app-badge" />
          </div>
        </div>
      </div>
      <div className="d3-footer-links">
        {footerNav.map(({ title, links }) => (
          <FooterColumn key={title} sectionPrefix={sectionPrefix} title={title} links={links} />
        ))}
      </div>
      <div className="d3-footer-bottom"><span>© 2026 DELIRIO</span><div>{legalNav.map(({ label, href }) => <Link key={href} to={href}>{label}</Link>)}</div></div>
    </footer>
  );
}

function FooterColumn({ sectionPrefix, title, links }: { sectionPrefix: '' | '/'; title: string; links: readonly NavLink[] }) {
  return <div><h3>{title}</h3>{links.map(({ label, href }) => <a key={label} href={href.startsWith('#') ? `${sectionPrefix}${href}` : href}>{label}</a>)}</div>;
}
