import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  brand,
  calls,
  capabilities,
  coachIntro,
  coachOrder,
  coaches,
  faqIntro,
  faqItems,
  footerNav,
  freeWeek,
  legalNav,
  positioning,
  pricing,
  sections,
} from '../../content';
import { AppStoreLink, headerCtaVisibility, useAskOnScreen, usePastHeroCta } from '../../landing';
import './sheet.css';

/**
 * The very short, one-board page. A placeholder for now: the content every design must carry, in plain
 * markup that passes the landing contract, waiting for its design.
 */
export default function SheetPage() {
  const headerBar = useRef<HTMLElement>(null);
  const heroAsk = useRef<HTMLDivElement>(null);
  const closingAsk = useRef<HTMLDivElement>(null);
  const pastHeroCta = usePastHeroCta(0.6);
  const askOnScreen = useAskOnScreen(headerBar, heroAsk, closingAsk);
  const showHeaderCta = askOnScreen === null ? pastHeroCta : !askOnScreen;

  return (
    <div className="sheet-page">
      <a className="sheet-skip" href="#main-content">{calls.skipToContent}</a>

      <header className="sheet-header" ref={headerBar}>
        <Link to="/">{brand.name}</Link>
        <AppStoreLink className="sheet-cta" {...headerCtaVisibility(showHeaderCta)}>{calls.downloadShort}</AppStoreLink>
      </header>

      <main id="main-content">
        <section id="product">
          <h1>{positioning.statement}</h1>
          <p>{positioning.summary}</p>
          <div ref={heroAsk}><AppStoreLink className="sheet-cta">{calls.download}</AppStoreLink></div>
        </section>

        <section id="how-it-works" aria-label={sections['how-it-works'].label}>
          {capabilities.map(({ id, headline, description }) => (
            <div key={id}>
              <h2>{headline}</h2>
              <p>{description}</p>
            </div>
          ))}
        </section>

        <section id="coaches">
          <h2>{coachIntro.headline}</h2>
          <p>{coachIntro.description}</p>
          {coachOrder.map((id) => (
            <div key={id}>
              <h3>{coaches[id].name}</h3>
              <p>{coaches[id].tagline}</p>
            </div>
          ))}
        </section>

        <section id="pricing">
          <h2>{freeWeek.headline}</h2>
          <p>{freeWeek.terms} {freeWeek.how}</p>
          <h3>{pricing.planName}</h3>
          {pricing.planOrder.map((period) => (
            <p key={period}>{pricing.plans[period].priceSentence}. {pricing.plans[period].standardRateSentence}</p>
          ))}
          <p>{pricing.smallPrint}</p>
        </section>

        <section id="faq">
          <h2>{faqIntro.headline}</h2>
          {faqItems.map(({ id, question, answer, link }) => (
            <details key={id}>
              <summary>{question}</summary>
              <p>{answer}</p>
              {link && <p><Link to={link.href}>{link.label}</Link></p>}
            </details>
          ))}
        </section>

        <section>
          <h2>{positioning.closingLine}</h2>
          <div ref={closingAsk}><AppStoreLink className="sheet-cta">{calls.download}</AppStoreLink></div>
        </section>
      </main>

      <footer>
        {[...footerNav, { title: brand.name, links: legalNav }].map(({ title, links }) => (
          <div key={title}>
            <p>{title}</p>
            <ul>{links.map(({ label, href }) => <li key={href + label}><a href={href}>{label}</a></li>)}</ul>
          </div>
        ))}
      </footer>
    </div>
  );
}
