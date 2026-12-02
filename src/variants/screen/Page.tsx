import { ChevronDown, Plus } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  captureCallReed,
  captureChatIrisLogged,
  captureCoachPicker,
  captureExerciseHistoryIris,
  captureProgramPushReed,
  captureRestIris,
  captureWorkoutCallVoiceLogReed,
  captureWorkoutSetReedCamera,
  irisHeadListening,
  reedHeadListening,
  srcSet,
  type AppCapture,
  type CoachHead,
} from '../../assets/kit';
import {
  brand,
  calls,
  capabilities,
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
  type CoachChannelId,
  type CoachId,
} from '../../content';
import { AppStoreLink, headerCtaVisibility, useAskOnScreen, usePastHeroCta } from '../../landing';
import { copy } from './copy';
import { Device, type Pin } from './Device';
import { HeroLoop } from './HeroLoop';
import { useHeroCtaFraction, useInView } from './hooks';
import './screen.css';

/** Phone-width devices fill most of the column; from 900px they are a fixed 340px. */
const DEVICE_SIZES = '(max-width: 899px) 80vw, 340px';

interface Plate {
  id: Exclude<CapabilityId, 'contact'>;
  capture: AppCapture;
  pins: readonly Pin[];
}

/**
 * Five capabilities, each beside the capture that shows it. The sixth, the coach
 * keeping in touch, has a section of its own: the call and chat captures, and the
 * other channels in words.
 *
 * Pins were placed by hand on the December captures (percent of the screen,
 * dot beside the thing it names). The Iris screens are one profile and agree
 * with each other and with the hero loop: split squats at 20 lb each, set 1 for
 * 11 reps, set 2 for 10, set 3 aiming at 9; bench last at 65 lb. The Reed
 * screens agree too: back squat at 135 lb for 10 on camera and said out loud.
 */
const PLATES: readonly Plate[] = [
  {
    id: 'plan',
    capture: captureProgramPushReed,
    pins: [
      { x: 98.5, y: 12, label: copy.plates.plan.days },
      { x: 98, y: 19.7, label: copy.plates.plan.edit },
      { x: 97.5, y: 45, label: copy.plates.plan.exercises },
    ],
  },
  {
    id: 'voice',
    capture: captureRestIris,
    pins: [
      { x: 97.5, y: 20.5, label: copy.plates.voice.next },
      { x: 96, y: 72.3, label: copy.plates.voice.coach, coach: 'iris' },
      { x: 80, y: 84, label: copy.plates.voice.rest },
    ],
  },
  {
    id: 'form',
    capture: captureWorkoutSetReedCamera,
    pins: [
      { x: 79.5, y: 14, label: copy.plates.form.cameraOn },
      { x: 98, y: 26, label: copy.plates.form.cameraView },
      { x: 96.5, y: 72.4, label: copy.plates.form.coach, coach: 'reed' },
    ],
  },
  {
    id: 'logging',
    capture: captureWorkoutCallVoiceLogReed,
    pins: [
      { x: 82, y: 16, label: copy.plates.logging.chat },
      { x: 31, y: 65.5, label: copy.plates.logging.said },
      { x: 61, y: 71.6, label: copy.plates.logging.readBack, coach: 'reed' },
    ],
  },
  {
    id: 'tracking',
    capture: captureExerciseHistoryIris,
    pins: [
      { x: 97.5, y: 24, label: copy.plates.tracking.lastNext },
      { x: 88, y: 30.2, label: copy.plates.tracking.unlock },
      { x: 95, y: 76, label: copy.plates.tracking.chart },
    ],
  },
];

/** The channels shown in words beside the call and chat captures: there is no iMessage capture. */
const TEXT_CHANNELS: readonly CoachChannelId[] = ['notifications', 'imessage'];

/**
 * The two channels shown with a capture: the call, and the chat. The chat
 * capture is a preview render of a sample conversation, and its caption says so.
 * Iris's chat fits her profile elsewhere on the page (Full Body A next, after a
 * rest day); Reed's call asks about pull day, beside his push, pull, legs plan.
 */
const FEATURED_CHANNELS: readonly { id: CoachChannelId; capture: AppCapture; caption: string }[] = [
  { id: 'calls', capture: captureCallReed, caption: copy.contact.callCaption },
  { id: 'chat', capture: captureChatIrisLogged, caption: copy.contact.chatCaption },
];

const COACH_HEADS: Record<CoachId, CoachHead> = {
  iris: irisHeadListening,
  reed: reedHeadListening,
};

const plateAnchor = (id: CapabilityId) => (id === 'contact' ? 'screen-contact' : `screen-${id}`);
const channel = (id: CoachChannelId) => coachChannels.find((item) => item.id === id)!;
const followGroup = footerNav.find((group) => group.title === 'Follow');
const [contactPromptLead, contactPromptTail = ''] = faqContact.prompt.split(faqContact.email);

export default function ScreenPage() {
  const headerRef = useRef<HTMLElement>(null);
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const closingCtaRef = useRef<HTMLDivElement>(null);
  // One download ask on screen at a time: the header's shows exactly while
  // neither the hero's nor the closing one has any part on screen below the
  // header. Without layout to measure (jsdom), fall back to scroll depth.
  const pastHeroCta = usePastHeroCta(useHeroCtaFraction(heroCtaRef, headerRef));
  const closingInView = useInView(closingCtaRef);
  const askOnScreen = useAskOnScreen(headerRef, heroCtaRef, closingCtaRef);
  const showHeaderCta = askOnScreen === null ? pastHeroCta && !closingInView : !askOnScreen;

  return (
    <div className="screen-page">
      <a className="screen-skip" href="#main-content">
        {calls.skipToContent}
      </a>

      <header className="screen-header" ref={headerRef}>
        <div className="screen-header-inner">
          <Link to="/" className="screen-wordmark" aria-label={brand.name}>
            <span className="screen-mark" aria-hidden="true" />
          </Link>
          <nav className="screen-nav" aria-label={copy.nav.primaryLabel}>
            {primaryNav.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className={id === 'pricing' ? undefined : 'screen-nav-wide'}
              >
                {sections[id].label}
              </a>
            ))}
            <a href="#faq">{sections.faq.label}</a>
          </nav>
          <AppStoreLink className="screen-header-cta" {...headerCtaVisibility(showHeaderCta)}>
            {calls.downloadShort}
          </AppStoreLink>
        </div>
      </header>

      <main id="main-content">
        <section className="screen-hero" aria-labelledby="screen-hero-title">
          <div className="screen-hero-copy">
            <h1 id="screen-hero-title" className="screen-display">
              {positioning.statement}
            </h1>
            <p className="screen-lede">{positioning.summary}</p>
            <div className="screen-hero-ask" ref={heroCtaRef}>
              <AppStoreLink className="screen-cta">{calls.download}</AppStoreLink>
              <p className="screen-ask-note">
                {positioning.availability} {freeWeek.terms}
              </p>
            </div>
          </div>
          <HeroLoop />
        </section>

        <section
          id="product"
          className="screen-section screen-index"
          aria-labelledby="screen-product-title"
        >
          <h2 id="screen-product-title" className="screen-index-title">
            {copy.product.title}
          </h2>
          <ul className="screen-index-list">
            {capabilities.map(({ id, label, headline }) => (
              <li key={id}>
                <a href={`#${plateAnchor(id)}`}>
                  <span className="screen-index-label">{label}</span>
                  <span className="screen-index-headline">{headline}</span>
                  <ChevronDown
                    aria-hidden="true"
                    size={18}
                    strokeWidth={2}
                    className="screen-index-icon"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="how-it-works"
          className="screen-section screen-how"
          aria-labelledby="screen-how-title"
        >
          <header className="screen-section-head">
            <h2 id="screen-how-title" className="screen-heading">
              {sections['how-it-works'].label}
            </h2>
            <p className="screen-section-lede">{copy.how.intro}</p>
          </header>

          {PLATES.map(({ id, capture, pins }, index) => {
            const capability = getCapability(id);
            return (
              <article
                key={id}
                id={plateAnchor(id)}
                className="screen-plate"
                data-flip={index % 2 === 1 ? 'true' : undefined}
                aria-labelledby={`screen-plate-${id}`}
              >
                <div className="screen-plate-copy">
                  <p className="screen-plate-label">{capability.label}</p>
                  <h3 id={`screen-plate-${id}`} className="screen-subheading">
                    {capability.headline}
                  </h3>
                  <p className="screen-plate-text">{capability.description}</p>
                  {capability.condition && <p className="screen-fine">{capability.condition}</p>}
                </div>
                <Device
                  capture={capture}
                  pins={pins}
                  sizes={DEVICE_SIZES}
                  keyLabel={copy.how.pinsLabel}
                />
              </article>
            );
          })}
        </section>

        <section
          id="screen-contact"
          className="screen-section screen-contact"
          aria-labelledby="screen-contact-title"
        >
          <header className="screen-section-head">
            <p className="screen-plate-label">{getCapability('contact').label}</p>
            <h2 id="screen-contact-title" className="screen-heading">
              {coachContact.headline}
            </h2>
            <p className="screen-section-lede">{coachContact.summary}</p>
          </header>

          <div className="screen-channels">
            {FEATURED_CHANNELS.map(({ id, capture, caption }) => (
              <article key={id} className="screen-channel screen-channel-feature">
                <Device capture={capture} sizes="(max-width: 899px) 72vw, 280px" />
                <p className="screen-channel-caption">{caption}</p>
                <h3 className="screen-channel-name">{channel(id).name}</h3>
                <p className="screen-channel-text">{channel(id).description}</p>
                <p className="screen-channel-note">{channel(id).availabilityNote}</p>
              </article>
            ))}
            <ul className="screen-channel-list" aria-label={copy.contact.moreLabel}>
              {TEXT_CHANNELS.map((id) => {
                const item = channel(id);
                return (
                  <li
                    key={id}
                    className="screen-channel screen-channel-plain"
                    data-plus={item.availability === 'plus' ? 'true' : undefined}
                  >
                    <h3 className="screen-channel-name">{item.name}</h3>
                    <p className="screen-channel-text">{item.description}</p>
                    <p className="screen-channel-note">{item.availabilityNote}</p>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="screen-fine screen-contact-fine">
            {coachContact.freeWeekNote} {coachContact.control}
          </p>
        </section>

        <section
          id="coaches"
          className="screen-section screen-coaches"
          aria-labelledby="screen-coaches-title"
        >
          <header className="screen-section-head">
            <h2 id="screen-coaches-title" className="screen-heading">
              {coachIntro.headline}
            </h2>
            <p className="screen-section-lede">{coachIntro.description}</p>
          </header>
          <div className="screen-coaches-body">
            <figure className="screen-coaches-picker">
              <Device capture={captureCoachPicker} sizes="(max-width: 899px) 72vw, 280px" />
              <figcaption className="screen-channel-caption">
                {copy.coaches.pickerCaption}
              </figcaption>
            </figure>
            <div className="screen-coach-grid">
              {coachOrder.map((id) => {
                const coach = coaches[id];
                const head = COACH_HEADS[id];
                return (
                  <article
                    key={id}
                    className="screen-coach"
                    data-coach={id}
                    aria-labelledby={`screen-coach-${id}`}
                  >
                    <div className="screen-coach-ring">
                      <img
                        src={head.lg.src}
                        srcSet={srcSet(head)}
                        sizes="(max-width: 899px) 112px, 144px"
                        width={head.lg.width}
                        height={head.lg.height}
                        alt={head.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <h3 id={`screen-coach-${id}`} className="screen-coach-name">
                      {coach.name}
                    </h3>
                    <p className="screen-coach-tagline">{coach.tagline}</p>
                    <p className="screen-coach-text">{coach.description}</p>
                    <blockquote className="screen-coach-quote">
                      <p>“{coach.quote}”</p>
                    </blockquote>
                  </article>
                );
              })}
            </div>
          </div>
          <p className="screen-fine screen-coach-fine">
            {coachIntro.choosing} {coachIntro.aiNote}
          </p>
        </section>

        <section
          id="pricing"
          className="screen-section screen-pricing"
          aria-labelledby="screen-pricing-title"
        >
          <header className="screen-section-head">
            <p className="screen-plate-label">{freeWeek.name}</p>
            <h2 id="screen-pricing-title" className="screen-heading">
              {freeWeek.headline}
            </h2>
            <p className="screen-section-lede screen-terms">{freeWeek.terms}</p>
          </header>
          <ul className="screen-week">
            {freeWeek.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
          <p className="screen-week-after">{freeWeek.afterwards}</p>

          <div className="screen-plus">
            <h3 className="screen-subheading">{pricing.planName}</h3>
            <p className="screen-plus-rate">
              <span className="screen-chip">{pricing.rateName}</span>
            </p>
            <div className="screen-plans">
              {pricing.planOrder.map((period) => {
                const plan = pricing.plans[period];
                return (
                  <div key={period} className="screen-plan">
                    <h4 className="screen-plan-name">{plan.name}</h4>
                    <p className="screen-plan-price">
                      <span className="screen-numerals">{plan.price}</span>
                      <span className="screen-plan-unit">
                        {plan.priceSentence.slice(plan.price.length)}
                      </span>
                    </p>
                    <p className="screen-plan-billing">
                      {plan.billing}
                      {plan.approxMonthly
                        ? ` ${copy.pricing.approxMonthly(plan.approxMonthly)}`
                        : ''}
                    </p>
                    <p className="screen-plan-standard">{plan.standardRateSentence}</p>
                  </div>
                );
              })}
            </div>
            <p className="screen-fine">{pricing.foundingRateNote}</p>

            <h4 className="screen-includes-title">{copy.pricing.includesTitle}</h4>
            <ul className="screen-includes">
              {pricing.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="screen-smallprint">
              <p>{pricing.purchase}</p>
              <p>{pricing.cancellation}</p>
              <p>{pricing.currency}</p>
            </div>
          </div>

          <div className="screen-needs">
            <h3 className="screen-subheading">{copy.pricing.requirementsTitle}</h3>
            <ul className="screen-needs-list">
              {requirements.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="screen-fine">{requirements.notes.join(' ')}</p>
          </div>
        </section>

        <section id="faq" className="screen-section screen-faq" aria-labelledby="screen-faq-title">
          <header className="screen-section-head">
            <h2 id="screen-faq-title" className="screen-heading">
              {faqIntro.headline}
            </h2>
            <p className="screen-section-lede">{faqIntro.description}</p>
          </header>
          {faqCategories.map(({ id, label, items }) => (
            <div key={id} className="screen-faq-group">
              <h3 className="screen-faq-category">{label}</h3>
              <div className="screen-faq-items">
                {items.map((item) => (
                  <details key={item.id} className="screen-faq-item">
                    <summary>
                      <span>{item.question}</span>
                      <Plus
                        aria-hidden="true"
                        size={20}
                        strokeWidth={2}
                        className="screen-faq-icon"
                      />
                    </summary>
                    <div className="screen-faq-answer">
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
            </div>
          ))}
          <p className="screen-faq-contact">
            {contactPromptLead}
            <a href={`mailto:${faqContact.email}`}>{faqContact.email}</a>
            {contactPromptTail}
          </p>
        </section>

        <section className="screen-section screen-closing" aria-labelledby="screen-closing-title">
          <h2 id="screen-closing-title" className="screen-display screen-closing-title">
            {positioning.headlines.readyWhenYouAre}
          </h2>
          <div className="screen-closing-ask" ref={closingCtaRef}>
            <AppStoreLink className="screen-cta">{calls.download}</AppStoreLink>
            <p className="screen-ask-note">
              {freeWeek.terms} {requirements.summary}
            </p>
          </div>
        </section>
      </main>

      <footer className="screen-footer">
        <div className="screen-footer-inner">
          <p className="screen-wordmark screen-footer-mark">
            <span className="screen-mark" role="img" aria-label={brand.name} />
          </p>
          <nav aria-label={copy.nav.footerLabel} className="screen-footer-nav">
            {legalNav.map(({ label, href }) => (
              <Link key={href} to={href}>
                {label}
              </Link>
            ))}
            <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>
          </nav>
          {followGroup && (
            <nav
              aria-label={copy.nav.followLabel}
              className="screen-footer-nav screen-footer-follow"
            >
              <span className="screen-footer-group" aria-hidden="true">
                {followGroup.title}
              </span>
              {followGroup.links.map(({ label, href }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ))}
            </nav>
          )}
          <p className="screen-footer-line">{positioning.closingLine}</p>
        </div>
      </footer>
    </div>
  );
}
