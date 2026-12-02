import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import {
  brand,
  calls,
  coachChannels,
  coachContact,
  coachIntro,
  coachOrder,
  coaches,
  faqCategories,
  faqContact,
  faqIntro,
  footerNav,
  freeWeek,
  getCapability,
  legalNav,
  positioning,
  pricing,
  primaryNav,
  requirements,
  sections,
  type CapabilityId,
  type CoachId,
} from '../../content';
import {
  captureChatIrisMissed,
  captureExerciseHistoryIris,
  captureProgramFullBodyIris,
  captureWorkoutCallVoiceLogReed,
  captureWorkoutSetReedCamera,
  irisThumbsUp,
  reedArmsFolded,
  srcSet,
  type CoachArt,
} from '../../assets/kit';
import { AppStoreLink, headerCtaVisibility, useAskOnScreen, usePastHeroCta } from '../../landing';
import { Capture, Loop } from './Capture';
import { copy } from './copy';
import { Head, Thread, type Mood } from './Thread';
import './thread.css';

const FIGURES: Record<CoachId, CoachArt> = { iris: irisThumbsUp, reed: reedArmsFolded };
const { chapters } = copy;

/** The heading and plain statement that stand outside the bubbles, for one chapter. */
function Statement({ id, headline, description, condition }: { id: string; headline: string; description: string; condition?: string }) {
  return (
    <div className="thread-statement">
      <h3 id={`${id}-title`}>{headline}</h3>
      <p className="thread-statement-text">{description}</p>
      {condition && <p className="thread-statement-note">{condition}</p>}
    </div>
  );
}

/** One chapter of the week: statement, the exchange, and the app screen that opens out in it. */
function Chapter({
  capability,
  anchor,
  children,
  aside,
  coach,
}: {
  capability?: CapabilityId;
  anchor: string;
  children: ReactNode;
  aside?: ReactNode;
  coach: CoachId;
}) {
  const statement = capability ? getCapability(capability) : null;
  return (
    <div id={anchor} className={`thread-chapter thread-chapter-${coach}${aside ? '' : ' thread-chapter-solo'}`} aria-labelledby={`${anchor}-title`} role="group">
      {statement ? (
        <Statement id={anchor} headline={statement.headline} description={statement.description} condition={statement.condition} />
      ) : (
        <Statement id={anchor} headline={positioning.continuity.headline} description={positioning.continuity.description} />
      )}
      {children}
      {aside && <div className="thread-chapter-aside">{aside}</div>}
    </div>
  );
}

function ChapterThread({ exchange, mood }: { exchange: Parameters<typeof Thread>[0]['exchange']; mood?: Mood }) {
  return (
    <>
      <Thread exchange={exchange} part="before" mood={mood} className="thread-chapter-before" />
      <Thread exchange={exchange} part="after" mood={mood} className="thread-chapter-after" />
    </>
  );
}

/**
 * Where, in viewport heights scrolled, the hero's download button has slid
 * under the sticky header: the moment the header's own button takes over, so
 * the page never shows two download asks and never none. The hero's button sits
 * at a different depth on a phone and on a desktop, so it is measured rather
 * than guessed, and again on resize.
 */
function useHeroCtaFraction(ask: RefObject<HTMLDivElement>): number {
  const [fraction, setFraction] = useState(0.5);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const button = ask.current?.querySelector('a');
      const rect = button?.getBoundingClientRect();
      // No layout (a test environment, a hidden tab): keep the default.
      if (!rect || !rect.height || !window.innerHeight) return;
      const header = document.querySelector('.thread-page .thread-header')?.getBoundingClientRect().height ?? 0;
      const bottom = rect.bottom + window.scrollY;
      setFraction(Math.max(0.05, (bottom - header) / window.innerHeight));
    };
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    request();
    window.addEventListener('resize', request, { passive: true });
    document.fonts?.ready.then(request).catch(() => {});
    return () => {
      window.removeEventListener('resize', request);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ask]);
  return fraction;
}

/**
 * Whether the closing section's download button is on screen below the header.
 * While it is, the header's button steps back, so the page still asks once.
 * Without IntersectionObserver this stays false and the header keeps its button.
 */
function useOnScreen(target: RefObject<HTMLElement>): boolean {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin: '-64px 0px 0px 0px',
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);
  return onScreen;
}

function Header({
  heroCtaFraction,
  heroAsk,
  closingAsk,
}: {
  heroCtaFraction: number;
  heroAsk: RefObject<HTMLDivElement>;
  closingAsk: RefObject<HTMLDivElement>;
}) {
  const bar = useRef<HTMLElement>(null);
  // One download ask on screen at a time: the header's shows exactly while
  // neither the hero's nor the closing one has any part on screen below the
  // header. Without layout to measure (jsdom), fall back to scroll depth.
  const closingOnScreen = useOnScreen(closingAsk);
  const fallback = usePastHeroCta(heroCtaFraction) && !closingOnScreen;
  const askOnScreen = useAskOnScreen(bar, heroAsk, closingAsk);
  const pastHeroCta = askOnScreen === null ? fallback : !askOnScreen;
  return (
    <header className="thread-header" ref={bar}>
      <div className="thread-header-inner">
        <Link className="thread-wordmark" to="/" aria-label={copy.homeLabel}>
          <span className="thread-mark" aria-hidden="true" />
        </Link>
        <nav className="thread-nav" aria-label={copy.primaryNavLabel}>
          {primaryNav.map((id) => (
            <a key={id} href={`#${id}`}>{sections[id].label}</a>
          ))}
        </nav>
        <AppStoreLink className="thread-button thread-header-cta" {...headerCtaVisibility(pastHeroCta)}>
          {calls.downloadShort}
        </AppStoreLink>
      </div>
    </header>
  );
}

function Hero({ ask }: { ask: RefObject<HTMLDivElement> }) {
  return (
    <section className="thread-hero" aria-labelledby="thread-hero-title">
      <div className="thread-hero-copy">
        <h1 id="thread-hero-title">{positioning.closingLine}</h1>
        <p className="thread-lead">
          <strong>{positioning.statement}</strong> {positioning.summary}
        </p>
        <div className="thread-ask" ref={ask}>
          <AppStoreLink className="thread-button thread-button-big">{calls.download}</AppStoreLink>
          <p className="thread-ask-terms">
            <strong>{freeWeek.headline}</strong> {freeWeek.terms}
          </p>
        </div>
        <p className="thread-hero-small">
          {requirements.summary} {coachIntro.aiNote}
        </p>
      </div>
      <div className="thread-hero-thread">
        <Thread exchange={copy.hero.exchange} mood="happy" className="thread-hero-exchange" />
        <p className="thread-illustration-note">{copy.hero.exchangeNote}</p>
      </div>
    </section>
  );
}

const CHAPTER_ANCHOR: Record<CapabilityId, string> = {
  plan: chapters.plan.anchor,
  voice: chapters.voice.anchor,
  form: chapters.form.anchor,
  logging: chapters.logging.anchor,
  tracking: chapters.tracking.anchor,
  contact: chapters.contact.anchor,
};
const CAPABILITY_ORDER: readonly CapabilityId[] = ['plan', 'voice', 'form', 'logging', 'tracking', 'contact'];

function Product() {
  return (
    <section id="product" className="thread-section thread-product" aria-labelledby="thread-product-title">
      <div className="thread-wrap">
        <h2 id="thread-product-title">{copy.product.heading}</h2>
        <nav aria-label={copy.product.indexLabel}>
          <ol className="thread-index">
            {CAPABILITY_ORDER.map((id) => {
              const capability = getCapability(id);
              return (
                <li key={id}>
                  <a href={`#${CHAPTER_ANCHOR[id]}`}>
                    <span className="thread-index-label">{capability.label}</span>
                    <span className="thread-index-headline">{capability.headline}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </section>
  );
}

function Coaches() {
  return (
    <section id="coaches" className="thread-section thread-coaches" aria-labelledby="thread-coaches-title">
      <div className="thread-wrap">
        <h2 id="thread-coaches-title">{coachIntro.headline}</h2>
        <p className="thread-section-lead">{coachIntro.description}</p>
        <ul className="thread-coach-list">
          {coachOrder.map((id) => {
            const coach = coaches[id];
            const figure = FIGURES[id];
            return (
              <li key={id} className={`thread-coach thread-coach-${id}`}>
                <img
                  className="thread-coach-figure"
                  src={figure.sm.src}
                  srcSet={srcSet(figure)}
                  sizes="(min-width: 960px) 200px, 132px"
                  width={figure.sm.width}
                  height={figure.sm.height}
                  alt={figure.alt}
                  loading="lazy"
                  decoding="async"
                />
                <div className="thread-coach-words">
                  <h3>{coach.name}</h3>
                  <p className="thread-coach-tagline">{coach.tagline}</p>
                  <figure className="thread-coach-quote">
                    <blockquote>
                      <p>{coach.quote}</p>
                    </blockquote>
                    <figcaption className="thread-sr">{copy.coaches.quoteLabel(coach.name)}</figcaption>
                  </figure>
                </div>
                <p className="thread-coach-description">{coach.description}</p>
              </li>
            );
          })}
        </ul>
        <p className="thread-coaches-small">{coachIntro.choosing}</p>
      </div>
    </section>
  );
}

function Week() {
  const contact = getCapability('contact');
  const imessage = coachChannels.find((channel) => channel.id === 'imessage');
  return (
    <section id="how-it-works" className="thread-section thread-week" aria-labelledby="thread-week-title">
      <div className="thread-wrap">
        <h2 id="thread-week-title">{copy.week.heading}</h2>
        <p className="thread-section-lead">{copy.week.intro}</p>
        <p className="thread-illustration-note thread-week-note">{copy.week.note}</p>

        <Chapter
          capability="plan"
          anchor={chapters.plan.anchor}
          coach="iris"
          aside={<Capture capture={captureProgramFullBodyIris} caption={chapters.plan.captureCaption} />}
        >
          <ChapterThread exchange={chapters.plan.exchange} />
        </Chapter>
      </div>

      {/* Monday and Tuesday's workouts: the coach heard, not read. Tuesday's set is
          logged before the camera chapter, because the in-call chat capture beside
          the logging chapter shows the call from its first line to the read-back. */}
      <div className="thread-band">
        <div className="thread-wrap">
          <Chapter capability="voice" anchor={chapters.voice.anchor} coach="iris" aside={<Loop caption={chapters.voice.captureCaption} />}>
            <ChapterThread exchange={chapters.voice.exchange} />
          </Chapter>
          <Chapter
            capability="logging"
            anchor={chapters.logging.anchor}
            coach="reed"
            aside={<Capture capture={captureWorkoutCallVoiceLogReed} caption={chapters.logging.captureCaption} />}
          >
            <ChapterThread exchange={chapters.logging.exchange} />
          </Chapter>
          <Chapter
            capability="form"
            anchor={chapters.form.anchor}
            coach="reed"
            aside={<Capture capture={captureWorkoutSetReedCamera} caption={chapters.form.captureCaption} />}
          >
            <ChapterThread exchange={chapters.form.exchange} />
          </Chapter>
        </div>
      </div>

      <div className="thread-wrap">
        <Chapter
          anchor={chapters.missed.anchor}
          coach="iris"
          aside={<Capture capture={captureChatIrisMissed} caption={chapters.missed.captureCaption} />}
        >
          <ChapterThread exchange={chapters.missed.exchange} />
        </Chapter>

        <Chapter
          capability="tracking"
          anchor={chapters.tracking.anchor}
          coach="iris"
          aside={<Capture capture={captureExerciseHistoryIris} caption={chapters.tracking.captureCaption} />}
        >
          <ChapterThread exchange={chapters.tracking.exchange} mood="happy" />
        </Chapter>

        {/* No capture: the only call capture asks about a pull day, which this week's plan does not have. */}
        <Chapter capability="contact" anchor={chapters.contact.anchor} coach="reed">
          <ChapterThread exchange={chapters.contact.call} />
        </Chapter>

        <div className="thread-chapter thread-chapter-iris thread-imessage" role="group" aria-labelledby="thread-imessage-title">
          <div className="thread-statement">
            <h4 id="thread-imessage-title">{chapters.contact.imessageHeading}</h4>
            {imessage && (
              <p className="thread-statement-text">
                {imessage.description} <strong>{imessage.availabilityNote}</strong>
              </p>
            )}
            <p className="thread-statement-note">{contact.condition}</p>
          </div>
          <div className="thread-channels thread-chapter-aside">
            <h4>{chapters.contact.channelsHeading}</h4>
            <ul className="thread-channel-list">
              {coachChannels.map((channel) => (
                <li key={channel.id} className={`thread-channel thread-channel-${channel.availability}`}>
                  <p className="thread-channel-name">{channel.name}</p>
                  <p className="thread-channel-who">{channel.availabilityNote}</p>
                </li>
              ))}
            </ul>
            <p className="thread-statement-note">{coachContact.control}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="thread-section thread-pricing" aria-labelledby="thread-pricing-title">
      <div className="thread-wrap">
        <div className="thread-free">
          <h2 id="thread-pricing-title">{freeWeek.headline}</h2>
          <p className="thread-free-terms">{freeWeek.terms}</p>
          <ul className="thread-free-details">
            {freeWeek.details.map((detail) => <li key={detail}>{detail}</li>)}
          </ul>
          <p className="thread-free-after">{freeWeek.afterwards}</p>
        </div>

        <h3 className="thread-plans-title">{pricing.planName}</h3>
        <p className="thread-section-lead">{pricing.summary}</p>
        <div className="thread-plans-row">
          <ul className="thread-plans">
            {pricing.planOrder.map((period) => {
              const plan = pricing.plans[period];
              return (
                <li key={period} className={`thread-plan thread-plan-${period}`}>
                  <h4>
                    {pricing.planName}, {plan.name.toLowerCase()}
                  </h4>
                  <p className="thread-plan-rate">{pricing.rateName}</p>
                  <p className="thread-plan-price">
                    <span className="thread-plan-amount">{plan.price}</span>{' '}
                    <span className="thread-plan-unit">{copy.pricing.perUnit(plan.unit)}</span>
                  </p>
                  {plan.approxMonthly && <p className="thread-plan-approx">{plan.approxMonthly}</p>}
                  <p className="thread-plan-billing">{plan.billing}</p>
                  <p className="thread-plan-standard">{plan.standardRateSentence}</p>
                </li>
              );
            })}
          </ul>
          <div className="thread-includes-card">
            <h4 className="thread-includes-title">{copy.pricing.includesHeading}</h4>
            <ul className="thread-includes">
              {pricing.includes.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
        <p className="thread-plan-note">{pricing.foundingRateNote}</p>

        <p className="thread-fine">
          {pricing.purchase} {pricing.cancellation} {pricing.currency}
        </p>
      </div>
    </section>
  );
}

function Requirements() {
  return (
    <section className="thread-section thread-needs" aria-labelledby="thread-needs-title">
      <div className="thread-wrap">
        <h2 id="thread-needs-title">{copy.requirements.heading}</h2>
        <ul className="thread-needs-list">
          {requirements.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="thread-fine">{requirements.notes.join(' ')}</p>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="thread-section thread-faq" aria-labelledby="thread-faq-title">
      <div className="thread-wrap">
        <h2 id="thread-faq-title">{faqIntro.headline}</h2>
        <p className="thread-section-lead">{faqIntro.description}</p>
        {faqCategories.map(({ id, label, items }) => (
          <div key={id} className="thread-faq-group">
            <h3>{label}</h3>
            {items.map((item) => (
              <details key={item.id} className="thread-faq-item">
                <summary>{item.question}</summary>
                <div className="thread-faq-answer">
                  <p>{item.answer}</p>
                  {item.link && (
                    <p>
                      <Link to={item.link.href}>{item.link.label}</Link>
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        ))}
        <p className="thread-faq-contact">
          {faqContact.prompt.replace(faqContact.email + '.', '')}
          <a href={`mailto:${faqContact.email}`}>{faqContact.email}</a>.
        </p>
      </div>
    </section>
  );
}

function Closing({ ask }: { ask: RefObject<HTMLDivElement> }) {
  return (
    <section className="thread-section thread-closing" aria-labelledby="thread-closing-title">
      <div className="thread-wrap">
        <div className="thread-closing-heads" aria-hidden="true">
          <Head coach="iris" mood="happy" size={88} className="thread-closing-head" />
          <Head coach="reed" mood="happy" size={88} className="thread-closing-head" />
        </div>
        <h2 id="thread-closing-title">{positioning.headlines.readyWhenYouAre}</h2>
        <div className="thread-ask thread-ask-center" ref={ask}>
          <AppStoreLink className="thread-button thread-button-big">{calls.download}</AppStoreLink>
          <p className="thread-ask-terms">
            <strong>{freeWeek.headline}</strong> {freeWeek.terms} {requirements.summary}
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const follow = footerNav.find((group) => group.title === 'Follow');
  return (
    <footer className="thread-footer">
      <div className="thread-wrap thread-footer-inner">
        <div className="thread-footer-brand">
          <p className="thread-wordmark"><span className="thread-mark" role="img" aria-label={brand.name} /></p>
          <p>{positioning.statement} {positioning.closingLine}</p>
        </div>
        <nav aria-label={copy.footer.sectionsLabel}>
          <ul>
            {[...primaryNav, 'faq' as const].map((id) => (
              <li key={id}><a href={`#${id}`}>{sections[id].label}</a></li>
            ))}
          </ul>
        </nav>
        <nav aria-label={copy.footer.legalLabel}>
          <ul>
            {legalNav.map(({ label, href }) => (
              <li key={href}><Link to={href}>{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="thread-footer-contact">
          <p className="thread-footer-heading">{copy.footer.contactHeading}</p>
          <p><a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a></p>
          {follow && (
            <>
              <p className="thread-footer-heading">{copy.footer.followHeading}</p>
              <ul>
                {follow.links.map(({ label, href }) => (
                  <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}

export default function ThreadPage() {
  const heroAsk = useRef<HTMLDivElement>(null);
  const heroCtaFraction = useHeroCtaFraction(heroAsk);
  const closingAsk = useRef<HTMLDivElement>(null);
  return (
    <div className="thread-page">
      <a className="thread-skip" href="#main-content">{calls.skipToContent}</a>
      <Header heroCtaFraction={heroCtaFraction} heroAsk={heroAsk} closingAsk={closingAsk} />
      <main id="main-content">
        <Hero ask={heroAsk} />
        <Product />
        <Coaches />
        <Week />
        <Pricing />
        <Requirements />
        <Faq />
        <Closing ask={closingAsk} />
      </main>
      <Footer />
    </div>
  );
}
