import { Link } from 'react-router-dom';
import {
  calls,
  capabilities,
  coachIntro,
  coachOrder,
  coaches,
  faqCategories,
  faqIntro,
  freeWeek,
  legalNav,
  positioning,
  pricing,
  primaryNav,
  sections,
} from '../../content';
import { AppStoreLink, headerCtaVisibility, usePastHeroCta } from '../../landing';
import './screen.css';

/**
 * PLACEHOLDER for the `screen` design (dark like the app, led by real app
 * screens). Replace this file wholesale.
 *
 * It is deliberately plain, and deliberately complete: it is the smallest page
 * that passes the landing contract (`Page.test.tsx`), so it doubles as a
 * worked example of what the contract asks for — skip link first, one `h1`,
 * the five section anchors, a header download link that hides until the
 * hero's is gone, prices from `src/content`, and every FAQ answer in the
 * document.
 */
export default function ScreenPage() {
  const pastHeroCta = usePastHeroCta();

  return (
    <div className="screen-page">
      <a className="screen-skip" href="#main-content">{calls.skipToContent}</a>

      <header className="screen-header">
        <Link to="/">Delirio</Link>
        <nav aria-label="Primary navigation">
          {primaryNav.map((id) => <a key={id} href={`#${id}`}>{sections[id].label}</a>)}
        </nav>
        <AppStoreLink className="screen-header-cta" {...headerCtaVisibility(pastHeroCta)}>
          {calls.downloadShort}
        </AppStoreLink>
      </header>

      <main id="main-content">
        <section className="screen-hero" aria-labelledby="screen-hero-title">
          <h1 id="screen-hero-title">Screen design (placeholder)</h1>
          <p>{positioning.statement} {positioning.summary}</p>
          <AppStoreLink className="screen-cta">{calls.download}</AppStoreLink>
          <p>{positioning.availability} {freeWeek.headline} {freeWeek.terms}</p>
        </section>

        <section id="product" aria-labelledby="screen-product-title">
          <h2 id="screen-product-title">{positioning.situationsTitle}</h2>
          <ul>
            {positioning.situations.map(({ title, description }) => <li key={title}>{title} {description}</li>)}
          </ul>
        </section>

        <section id="how-it-works" aria-labelledby="screen-how-title">
          <h2 id="screen-how-title">{sections['how-it-works'].label}</h2>
          <ul>
            {capabilities.map(({ id, headline, description }) => <li key={id}>{headline} {description}</li>)}
          </ul>
        </section>

        <section id="coaches" aria-labelledby="screen-coaches-title">
          <h2 id="screen-coaches-title">{coachIntro.headline}</h2>
          <p>{coachIntro.description}</p>
          <ul>
            {coachOrder.map((id) => <li key={id}>{coaches[id].name}: {coaches[id].description}</li>)}
          </ul>
        </section>

        <section id="pricing" aria-labelledby="screen-pricing-title">
          <h2 id="screen-pricing-title">{freeWeek.headline}</h2>
          <p>{freeWeek.terms} {freeWeek.details.join(' ')}</p>
          <ul>
            {pricing.planOrder.map((period) => {
              const plan = pricing.plans[period];
              return <li key={period}>{pricing.planName}, {plan.name}: {plan.priceSentence}. {plan.standardRateSentence}</li>;
            })}
          </ul>
          <p>{pricing.currency} {pricing.purchase} {pricing.cancellation}</p>
        </section>

        <section id="faq" aria-labelledby="screen-faq-title">
          <h2 id="screen-faq-title">{faqIntro.headline}</h2>
          {faqCategories.map(({ id, label, items }) => (
            <div key={id}>
              <h3>{label}</h3>
              {items.map((item) => (
                <details key={item.id}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                  {item.link && <p><Link to={item.link.href}>{item.link.label}</Link></p>}
                </details>
              ))}
            </div>
          ))}
        </section>
      </main>

      <footer className="screen-footer">
        <nav aria-label="Site">
          {legalNav.map(({ label, href }) => <Link key={href} to={href}>{label}</Link>)}
        </nav>
      </footer>
    </div>
  );
}
