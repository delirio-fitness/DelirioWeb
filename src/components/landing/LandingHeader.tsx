import { Link } from 'react-router-dom';
import { AppStoreLink } from './AppStoreLink';
import { Logo } from '../logo';
import { calls, primaryNav, sections } from '../../content';

export function LandingHeader({ sectionPrefix = '' }: { sectionPrefix?: '' | '/' }) {
  return (
    <>
      <a className="d3-skip" href={`${sectionPrefix}#main-content`}>
        {calls.skipToContent}
      </a>
      <header className="d3-legal-header">
        <Link className="d3-logo" to="/" aria-label="Delirio home"><Logo color="white" width="22" height="31" /></Link>
        <nav className="d3-legal-nav" aria-label="Primary navigation">
          {primaryNav.map((id) => (
            <a key={id} href={`${sectionPrefix}#${id}`}>{sections[id].label}</a>
          ))}
        </nav>
        {/* Straight to the store, not back to the landing page first: there is
            no on-page destination for a download the way there was for the
            waitlist gate, so `sectionPrefix` has nothing to do here. */}
        <AppStoreLink className="d3-header-cta">{calls.downloadShort.toUpperCase()}</AppStoreLink>
      </header>
    </>
  );
}
