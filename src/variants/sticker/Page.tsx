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
import './sticker.css';

/**
 * PLACEHOLDER for the `sticker` design (violet-and-cream, matching the App
 * Store page's sticker look). Replace this file wholesale.
 *
 * It is deliberately plain, and deliberately complete: it is the smallest page
 * that passes the landing contract (`Page.test.tsx`), so it doubles as a
 * worked example of what the contract asks for — skip link first, one `h1`,
 * the five section anchors, a header download link that hides until the
 * hero's is gone, prices from `src/content`, and every FAQ answer in the
 * document.
 */
export default function StickerPage() {
  const pastHeroCta = usePastHeroCta();

  return (
    <div className="sticker-page">
      <a className="sticker-skip" href="#main-content">{calls.skipToContent}</a>

      <header className="sticker-header">
        <Link to="/">Delirio</Link>
        <nav aria-label="Primary navigation">
          {primaryNav.map((id) => <a key={id} href={`#${id}`}>{sections[id].label}</a>)}
        </nav>
        <AppStoreLink className="sticker-header-cta" {...headerCtaVisibility(pastHeroCta)}>
          {calls.downloadShort}
        </AppStoreLink>
      </header>

      <main id="main-content">
        <section className="sticker-hero" aria-labelledby="sticker-hero-title">
          <h1 id="sticker-hero-title">Sticker design (placeholder)</h1>
          <p>{positioning.statement} {positioning.summary}</p>
          <AppStoreLink className="sticker-cta">{calls.download}</AppStoreLink>
          <p>{positioning.availability} {freeWeek.headline} {freeWeek.terms}</p>
        </section>

        <section id="product" aria-labelledby="sticker-product-title">
          <h2 id="sticker-product-title">{positioning.situationsTitle}</h2>
          <ul>
            {positioning.situations.map(({ title, description }) => <li key={title}>{title} {description}</li>)}
          </ul>
        </section>

        <section id="how-it-works" aria-labelledby="sticker-how-title">
          <h2 id="sticker-how-title">{sections['how-it-works'].label}</h2>
          <ul>
            {capabilities.map(({ id, headline, description }) => <li key={id}>{headline} {description}</li>)}
          </ul>
        </section>

        <section id="coaches" aria-labelledby="sticker-coaches-title">
          <h2 id="sticker-coaches-title">{coachIntro.headline}</h2>
          <p>{coachIntro.description}</p>
          <ul>
            {coachOrder.map((id) => <li key={id}>{coaches[id].name}: {coaches[id].description}</li>)}
          </ul>
        </section>

        <section id="pricing" aria-labelledby="sticker-pricing-title">
          <h2 id="sticker-pricing-title">{freeWeek.headline}</h2>
          <p>{freeWeek.terms} {freeWeek.details.join(' ')}</p>
          <ul>
            {pricing.planOrder.map((period) => {
              const plan = pricing.plans[period];
              return <li key={period}>{pricing.planName}, {plan.name}: {plan.priceSentence}. {plan.standardRateSentence}</li>;
            })}
          </ul>
          <p>{pricing.currency} {pricing.purchase} {pricing.cancellation}</p>
        </section>

        <section id="faq" aria-labelledby="sticker-faq-title">
          <h2 id="sticker-faq-title">{faqIntro.headline}</h2>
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

      <footer className="sticker-footer">
        <nav aria-label="Site">
          {legalNav.map(({ label, href }) => <Link key={href} to={href}>{label}</Link>)}
        </nav>
      </footer>
    </div>
  );
}
