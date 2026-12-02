import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ChevronDown, ChevronRight, Flame, Headset, Menu, Timer, TrendingUp, X } from 'lucide-react';
import { AppStoreLink } from '../components/landing/AppStoreLink';
import { CoachIntroSection } from '../components/landing/CoachIntroSection';
import { HeroExperiment } from '../components/landing/HeroExperiment';
import { LandingFooter } from '../components/landing/LandingFooter';
import { ProductMomentsSection } from '../components/landing/ProductMomentsSection';
import { Logo } from '../components/logo';
import {
  brand,
  calls,
  faqCategories,
  faqContact,
  faqIntro,
  freeWeek,
  positioning,
  pricing,
  primaryNav,
  sections,
  type BillingPeriod,
  type FaqCategoryId,
} from '../content';
import { useLandingVariant } from '../hooks/useLandingVariant';
import { recordPageView } from '../services/conversionEvents';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// The words live in `src/content`; the icons, the uppercase and the layout are
// this page's own.
const situationIcons = [Activity, Flame, Timer, TrendingUp] as const;

const INITIAL_FAQ_COUNT = 3;
const FAQ_BATCH_SIZE = 3;

function faqItemsFor(category: FaqCategoryId) {
  return faqCategories.find(({ id }) => id === category)?.items ?? [];
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerAtTop, setHeaderAtTop] = useState(true);
  const [faqCategory, setFaqCategory] = useState<FaqCategoryId>('ai');
  const [openFaqs, setOpenFaqs] = useState(() => new Set<number>());
  const [visibleFaqCount, setVisibleFaqCount] = useState(INITIAL_FAQ_COUNT);
  const [pastHeroCta, setPastHeroCta] = useState(false);
  const landingVariant = useLandingVariant();
  const faqPanelRef = useRef<HTMLDivElement>(null);
  const previousFaqHeightRef = useRef<number | null>(null);

  // The landing was reached. Not a conversion and not a CTA — it is what tells
  // Meta the visitors who *didn't* convert exist, which is the bulk of what its
  // optimizer runs on. Fires once per visit, from here rather than `main.tsx`,
  // so the legal pages stay silent.
  useEffect(() => {
    recordPageView();
  }, []);

  // A hash that arrives with the document — `#coaches` from a legal page's nav,
  // say — is resolved by the browser before React has rendered anything, so the
  // target does not exist yet and the jump is silently dropped: the visitor
  // lands at the top of the page instead of on the section they asked for.
  // Repeat it once the section is actually in the DOM, and again after `load`,
  // because a late image can move the target out from under the first jump.
  //
  // A hash with no matching section — `#wishlist`, from a link that predates the
  // waitlist being scrapped — resolves to nothing and leaves the visitor at the
  // top of the page, which is where a download CTA is anyway.
  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId) return;

    let frame = 0;
    let landedAt: number | null = null;
    const jump = () => {
      // Once the visitor has scrolled for themselves, stop moving the page.
      if (landedAt !== null && Math.abs(window.scrollY - landedAt) > 2) return;
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      landedAt = window.scrollY;
    };
    frame = window.requestAnimationFrame(jump);
    window.addEventListener('load', jump);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', jump);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const updateHeader = () => {
      frame = 0;
      const atTop = window.scrollY <= 8;
      setHeaderAtTop(atTop);
      if (atTop) setMenuOpen(false);
      // Half a viewport is roughly where the centred hero's own button leaves
      // the screen, which is when the header has to take the download over.
      setPastHeroCta(window.scrollY > window.innerHeight * 0.5);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    };
    updateHeader();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const panel = faqPanelRef.current;
    const previousHeight = previousFaqHeightRef.current;
    previousFaqHeightRef.current = null;
    if (!panel || previousHeight === null || typeof panel.animate !== 'function') return;
    const nextHeight = panel.getBoundingClientRect().height;
    if (Math.abs(nextHeight - previousHeight) < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    panel.style.overflow = 'hidden';
    const animation = panel.animate(
      [{ height: `${previousHeight}px` }, { height: `${nextHeight}px` }],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
    const restoreOverflow = () => { panel.style.overflow = ''; };
    animation.addEventListener('finish', restoreOverflow, { once: true });
    animation.addEventListener('cancel', restoreOverflow, { once: true });
    return () => animation.cancel();
  }, [faqCategory, openFaqs, visibleFaqCount]);

  function prepareFaqResize() {
    previousFaqHeightRef.current = faqPanelRef.current?.getBoundingClientRect().height ?? null;
  }

  function toggleFaq(index: number) {
    prepareFaqResize();
    setOpenFaqs((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function selectFaqCategory(category: FaqCategoryId) {
    if (category === faqCategory) return;
    prepareFaqResize();
    setFaqCategory(category);
    setOpenFaqs(new Set());
    setVisibleFaqCount(INITIAL_FAQ_COUNT);
  }

  function showMoreFaqs() {
    prepareFaqResize();
    setVisibleFaqCount((current) => Math.min(
      current + FAQ_BATCH_SIZE,
      faqItemsFor(faqCategory).length,
    ));
  }


  return (
    <div className="d3-page" data-landing-variant={landingVariant}>
      <a className="d3-skip" href="#main-content">{calls.skipToContent}</a>
      <header className={`d3-header ${headerAtTop ? 'is-at-top' : ''}`}>
        <Link className="d3-logo" to="/" aria-label="Delirio home"><Logo color="white" width="22" height="31" /></Link>
        <nav className={`d3-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
          {primaryNav.map((id) => (
            <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{sections[id].label}</a>
          ))}
        </nav>
        {/* Held back until the hero's own button has scrolled away, so the page
            never shows two of the same ask at once, and never none. Rendered
            either way rather than mounted on scroll: `visibility` keeps the
            row's spacing fixed, so the nav and menu do not jump when it
            arrives. `aria-hidden` and `tabIndex` do the same job for screen
            readers and the keyboard, rather than leaving it to a stylesheet. */}
        <AppStoreLink
          className={`d3-header-cta ${pastHeroCta ? '' : 'is-hidden'}`}
          aria-hidden={!pastHeroCta}
          tabIndex={pastHeroCta ? undefined : -1}
        >
          {calls.downloadShort.toUpperCase()}
        </AppStoreLink>
        <button className="d3-menu" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main id="main-content">
        <HeroExperiment variant={landingVariant} />

        <section id="product" className="d3-system" aria-label="Delirio coaching experience">
          <section className="d3-problem-band" aria-labelledby="problem-band-title">
            <header className="d3-problem-intro">
              <h2 id="problem-band-title">{positioning.situationsTitle.toUpperCase()}</h2>
            </header>
            <div className="d3-movements">
              {positioning.situations.map(({ title, description }, index) => {
                const SituationIcon = situationIcons[index % situationIcons.length];
                return (
                  <article key={title}>
                    <SituationIcon className="d3-movement-icon" aria-hidden="true" strokeWidth={1.8} />
                    <div className="d3-movement-copy">
                      <h3>{title.toUpperCase()}</h3>
                      <p>{description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <ProductMomentsSection />
          <CoachIntroSection />
        </section>

        <section id="pricing" className="d3-pricing-wrap" aria-labelledby="pricing-title">
          <div className="d3-pricing">
            <div className="d3-pricing-intro">
              <h2 id="pricing-title">{freeWeek.headline.toUpperCase()}</h2>
              <p className="d3-pricing-lead">{freeWeek.terms}</p>
              <p>{freeWeek.details.join(' ')}</p>
              <p>{freeWeek.afterwards}</p>
              <p className="d3-pricing-terms">{pricing.currency} {pricing.purchase} {pricing.cancellation}</p>
              <p className="d3-pricing-contact">Contact <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a> for more information.</p>
            </div>
            {pricing.planOrder.map((period) => <PlanCard key={period} period={period} />)}
          </div>
        </section>

        <section id="faq" className="d3-faq-wrap" aria-labelledby="faq-title">
          <div ref={faqPanelRef} className="d3-faq">
            <div className="d3-faq-left">
              <div className="d3-faq-intro">
                <h2 id="faq-title">{faqIntro.headline.toUpperCase()}</h2>
                <p>{faqIntro.description}</p>
              </div>
              <div className="d3-faq-categories" role="group" aria-label="FAQ categories">
                {faqCategories.map(({ id, label }) => <button key={id} type="button" aria-pressed={faqCategory === id} onClick={() => selectFaqCategory(id)}>{label}</button>)}
                <a className="d3-faq-contact" href={`mailto:${faqContact.email}`}><Headset aria-hidden="true" /><span>{faqContact.prompt}</span></a>
              </div>
            </div>
            <div className="d3-faq-list" aria-live="polite">
              {faqItemsFor(faqCategory).slice(0, visibleFaqCount).map(({ id, question, answer, link }, index) => {
                const open = openFaqs.has(index);
                return <article key={id}>
                  <h3>
                    <button type="button" aria-expanded={open} onClick={() => toggleFaq(index)}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <b>{question}</b>
                      {open ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
                    </button>
                  </h3>
                  <div hidden={!open}>
                    <p>{answer}</p>
                    {link && <p className="d3-faq-answer-link"><Link to={link.href}>{link.label}</Link></p>}
                  </div>
                </article>;
              })}
              {visibleFaqCount < faqItemsFor(faqCategory).length && (
                <article className="d3-faq-more">
                  <h3>
                    <button type="button" onClick={showMoreFaqs}>
                      <b>MORE...</b>
                    </button>
                  </h3>
                </article>
              )}
            </div>
          </div>
        </section>
      </main>

      <LandingFooter sectionPrefix="" />
    </div>
  );
}

/**
 * One Delirio Plus billing period at the founding rate. The standard rate is a
 * plain sentence beside it: no strikethrough, no percent off, no "save" figure.
 */
function PlanCard({ period }: { period: BillingPeriod }) {
  const plan = pricing.plans[period];
  return (
    <article className={`d3-plan d3-plan-${period}`}>
      <div className="d3-plan-tag">{pricing.rateName.toUpperCase()}</div>
      <p>{pricing.planName.toUpperCase()} · {plan.name.toUpperCase()}</p>
      <h3>{plan.price}</h3>
      <strong>PER {plan.unit.toUpperCase()}</strong>
      {plan.approxMonthly && <div className="d3-effective">{plan.approxMonthly.toUpperCase()}</div>}
      <small className="d3-plan-standard">{plan.standardRateSentence}</small>
      <small>{plan.billing}</small>
      <ul>{pricing.includes.map((benefit) => <li key={benefit}>✓&nbsp;&nbsp; {benefit}</li>)}</ul>
    </article>
  );
}
