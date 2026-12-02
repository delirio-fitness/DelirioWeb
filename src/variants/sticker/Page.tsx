import { Check, Pause, Play, Plus } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  captureCallReed,
  captureChatIrisLogged,
  captureExerciseHistoryIris,
  captureProgramPushReed,
  captureWorkoutSetIris,
  captureWorkoutSetReedCamera,
  captureWorkoutSetReedReverseFly,
  loopWorkoutSetIris,
} from '../../assets/kit';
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
  type CoachChannelId,
} from '../../content';
import { AppStoreLink, headerCtaVisibility, useAskOnScreen, usePastHeroCta } from '../../landing';
import { bubbles, labels } from './copy';
import { figures, heads } from './figures';
import { Accent, Bubble, Figure, LoopPhone, Phone, Wave, useStickerReveal } from './parts';
import './sticker.css';

type Ground = 'violet' | 'cream';

/** Sticker `sizes`: phones are told 160px so even a 3x screen takes the 1000px file (about 2.4x at its drawn size). */
const FIGURE_SIZES = '(max-width: 899px) 160px, 320px';

/**
 * One beat of the store's story: a capability's headline, a stage that shows
 * it, and the capability's own description and condition underneath.
 */
function Beat({
  id,
  accent,
  ground,
  flip = false,
  wave,
  stage,
  stageClass,
  note,
}: {
  id: CapabilityId;
  accent: number;
  ground: Ground;
  flip?: boolean;
  wave: ReactNode;
  stage: ReactNode;
  stageClass: string;
  /** A line about the capture on the stage, printed with the beat's text. */
  note?: string;
}) {
  const capability = getCapability(id);
  const titleId = `sticker-beat-${id}`;
  return (
    <div className={`sticker-beat sticker-ground-${ground}${flip ? ' sticker-beat--flip' : ''}`} aria-labelledby={titleId} role="group">
      <div className="sticker-beat-inner">
        <h2 className="sticker-beat-title" id={titleId}>
          <Accent text={capability.headline} words={accent} />
        </h2>
        <div className={`sticker-stage ${stageClass}`} data-sticker-reveal="">
          {stage}
        </div>
        <div className="sticker-beat-text">
          <p>{capability.description}</p>
          {'condition' in capability && capability.condition && <p className="sticker-fine">{capability.condition}</p>}
          {/* Every beat's stage carries a scripted speech bubble, so every beat says so. */}
          <p className="sticker-fine">{[note, labels.exampleBubble].filter(Boolean).join(' ')}</p>
        </div>
      </div>
      {wave}
    </div>
  );
}

function channel(id: CoachChannelId) {
  const found = coachChannels.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown channel: ${id}`);
  return found;
}

export default function StickerPage() {
  const root = useRef<HTMLDivElement>(null);
  const heroCta = useRef<HTMLDivElement>(null);
  const closingAsk = useRef<HTMLDivElement>(null);
  const headerBar = useRef<HTMLDivElement>(null);
  useStickerReveal(root);

  // One download ask on screen at a time: the header's shows exactly while
  // neither the hero's nor the closing section's has any part on screen below
  // the header bar. Without layout to measure (jsdom), it falls back to 0.6 of
  // a viewport scrolled, which is where the hero's has gone at every width.
  const pastHeroFraction = usePastHeroCta(0.6);
  const askOnScreen = useAskOnScreen(headerBar, heroCta, closingAsk);
  const showHeaderCta = askOnScreen === null ? pastHeroFraction : !askOnScreen;

  const contact = getCapability('contact');
  const imessage = channel('imessage');
  const callChannel = channel('calls');
  const chat = channel('chat');
  const notifications = channel('notifications');
  const year = new Date().getFullYear();

  return (
    <div className="sticker-page" ref={root}>
      <a className="sticker-skip" href="#main-content">{calls.skipToContent}</a>

      <header className="sticker-header">
        <div className="sticker-header-bar" ref={headerBar}>
          <Link className="sticker-wordmark" to="/" aria-label={labels.home}><span className="sticker-mark" aria-hidden="true" /></Link>
          <nav className="sticker-header-nav" aria-label={labels.headerNav}>
            {primaryNav.map((id) => <a key={id} href={`#${id}`}>{sections[id].label}</a>)}
          </nav>
          <AppStoreLink className="sticker-header-cta" {...headerCtaVisibility(showHeaderCta)}>
            {calls.downloadShort}
          </AppStoreLink>
        </div>
      </header>

      <main id="main-content">
        {/* Beat 1: meet your AI personal trainer. */}
        <section id="product" className="sticker-hero sticker-ground-violet" aria-labelledby="sticker-hero-title">
          <div className="sticker-hero-inner">
            <div className="sticker-hero-copy">
              <h1 id="sticker-hero-title"><Accent text={positioning.statement} words={3} /></h1>
              <p className="sticker-hero-summary">{positioning.summary}</p>
              <div className="sticker-hero-ask">
                <div className="sticker-hero-cta" ref={heroCta}>
                  <AppStoreLink className="sticker-cta">{calls.download}</AppStoreLink>
                </div>
                <p className="sticker-hero-free">
                  <strong>{freeWeek.headline}</strong> {freeWeek.terms}
                </p>
              </div>
              <p className="sticker-hero-req">{requirements.summary}</p>
            </div>
            <div className="sticker-hero-art">
              <span className="sticker-hero-disc" aria-hidden="true" />
              <Phone capture={captureWorkoutSetIris} className="sticker-hero-phone" sizes="300px" />
              <figure className="sticker-hero-coach sticker-hero-coach--reed">
                <Figure art={figures.heroReed} sizes="(max-width: 599px) 160px, 340px" eager />
                <figcaption className="sticker-tag">{coaches.reed.name}</figcaption>
              </figure>
              <figure className="sticker-hero-coach sticker-hero-coach--iris">
                <Figure art={figures.heroIris} sizes="(max-width: 599px) 160px, 340px" eager />
                <figcaption className="sticker-tag">{coaches.iris.name}</figcaption>
              </figure>
            </div>
          </div>
          <Wave into="cream" shape={0} />
        </section>

        <section id="how-it-works" className="sticker-beats" aria-label={sections['how-it-works'].label}>
          {/* Beat 2: talks you through every set. */}
          <Beat
            id="voice"
            accent={2}
            ground="cream"
            stageClass="sticker-stage--voice"
            wave={<Wave into="violet" shape={1} />}
            stage={(
              <>
                <span className="sticker-disc" aria-hidden="true" />
                <LoopPhone loop={loopWorkoutSetIris} pauseLabel={labels.pauseVideo} playLabel={labels.playVideo}>
                  {(playing) => (playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />)}
                </LoopPhone>
                <Figure art={figures.voiceFigure} sizes={FIGURE_SIZES} className="sticker-stage-figure" />
                <Bubble coach={bubbles.voice.coach} text={bubbles.voice.text} className="sticker-stage-bubble" />
              </>
            )}
          />

          {/* Beat 3: checks your form on camera. */}
          <Beat
            id="form"
            accent={2}
            ground="violet"
            flip
            stageClass="sticker-stage--form"
            note={labels.sampleCamera}
            wave={<Wave into="cream" shape={2} />}
            stage={(
              <>
                <span className="sticker-disc" aria-hidden="true" />
                <Phone capture={captureWorkoutSetReedReverseFly} />
                <Figure art={figures.formFigure} sizes={FIGURE_SIZES} className="sticker-stage-figure" />
                <Bubble coach={bubbles.form.coach} text={bubbles.form.text} className="sticker-stage-bubble" />
              </>
            )}
          />

          {/* Beat 4: say it, it's logged. */}
          <Beat
            id="logging"
            accent={2}
            ground="cream"
            stageClass="sticker-stage--logging"
            note={labels.sampleCamera}
            wave={<Wave into="violet" shape={0} flip />}
            stage={(
              <>
                <span className="sticker-disc" aria-hidden="true" />
                <Phone capture={captureWorkoutSetReedCamera} />
                <Bubble text={bubbles.logSaid.text} className="sticker-stage-bubble sticker-bubble--said" />
                <Bubble
                  coach={bubbles.logEcho.coach}
                  head={heads.logEcho}
                  text={bubbles.logEcho.text}
                  className="sticker-stage-bubble sticker-bubble--echo"
                />
              </>
            )}
          />

          {/* Beat 5: tracks every lift and record. */}
          <Beat
            id="tracking"
            accent={1}
            ground="violet"
            flip
            stageClass="sticker-stage--tracking"
            wave={<Wave into="cream" shape={1} flip />}
            stage={(
              <>
                <span className="sticker-disc" aria-hidden="true" />
                <Phone capture={captureExerciseHistoryIris} />
                <Figure art={figures.trackingFigure} sizes={FIGURE_SIZES} className="sticker-stage-figure" />
                <Bubble coach={bubbles.tracking.coach} text={bubbles.tracking.text} className="sticker-stage-bubble" />
              </>
            )}
          />

          {/* Beat 6: adjusts your plan as you go. */}
          <Beat
            id="plan"
            accent={3}
            ground="cream"
            stageClass="sticker-stage--plan"
            wave={<Wave into="violet" shape={2} />}
            stage={(
              <>
                <span className="sticker-disc" aria-hidden="true" />
                <Phone capture={captureProgramPushReed} />
                <Figure art={figures.planFigure} sizes={FIGURE_SIZES} className="sticker-stage-figure" />
                <Bubble coach={bubbles.plan.coach} text={bubbles.plan.text} className="sticker-stage-bubble" />
              </>
            )}
          />

          {/* Beats 7 and 8: texts you in iMessage, even calls you. */}
          <div className="sticker-beat sticker-contact sticker-ground-violet" role="group" aria-labelledby="sticker-beat-contact">
            <div className="sticker-contact-inner">
              <div className="sticker-contact-head">
                <h2 className="sticker-beat-title" id="sticker-beat-contact">
                  <Accent text={contact.headline} words={3} />
                </h2>
                <p className="sticker-contact-summary">{coachContact.summary}</p>
              </div>

              <div className="sticker-contact-feature">
                <div className="sticker-channel sticker-channel--imessage">
                  <div className="sticker-stage sticker-stage--texts" data-sticker-reveal="">
                    <span className="sticker-disc" aria-hidden="true" />
                    <Figure art={figures.textsFigure} sizes={FIGURE_SIZES} className="sticker-stage-figure" />
                    <span className="sticker-tag sticker-tag--plus">{pricing.planName}</span>
                  </div>
                  <h3>{imessage.name}</h3>
                  <p>{imessage.description}</p>
                  <p className="sticker-chip">{imessage.availabilityNote}</p>
                </div>

                <div className="sticker-channel sticker-channel--calls">
                  <div className="sticker-stage sticker-stage--calls" data-sticker-reveal="">
                    <span className="sticker-disc" aria-hidden="true" />
                    <Phone capture={captureCallReed} />
                    <Figure art={figures.callsFigure} sizes={FIGURE_SIZES} className="sticker-stage-figure" />
                  </div>
                  <h3>{callChannel.name}</h3>
                  <p>{callChannel.description}</p>
                  <p className="sticker-chip">{callChannel.availabilityNote}</p>
                </div>
              </div>

              <div className="sticker-contact-more">
                {/* The chat, shown in the app: a preview render of a sample conversation, and the card says so. */}
                <div className="sticker-channel-card sticker-channel-card--chat">
                  <Phone capture={captureChatIrisLogged} className="sticker-chat-phone" sizes="(max-width: 899px) 200px, 220px" />
                  <div className="sticker-channel-card-text">
                    <h3>{chat.name}</h3>
                    <p>{chat.description}</p>
                    <p className="sticker-chip">{chat.availabilityNote}</p>
                    <p className="sticker-fine">{labels.sampleChat}</p>
                  </div>
                </div>
                <div className="sticker-channel-card">
                  <h3>{notifications.name}</h3>
                  <p>{notifications.description}</p>
                  <p className="sticker-chip">{notifications.availabilityNote}</p>
                </div>
              </div>
              <p className="sticker-fine sticker-contact-fine">{contact.condition} {coachContact.control}</p>
            </div>
            <Wave into="cream" shape={0} />
          </div>
        </section>

        <section id="coaches" className="sticker-coaches sticker-ground-cream" aria-labelledby="sticker-coaches-title">
          <div className="sticker-coaches-inner">
            <div className="sticker-section-head">
              <h2 id="sticker-coaches-title"><Accent text={coachIntro.headline} words={3} /></h2>
              <p>{coachIntro.description}</p>
            </div>
            <div className="sticker-coach-cards">
              {coachOrder.map((id) => {
                const coach = coaches[id];
                const art = id === 'iris' ? figures.coachIris : figures.coachReed;
                return (
                  <div className={`sticker-coach-card sticker-coach-card--${id}`} key={id} data-sticker-reveal="">
                    <div className="sticker-coach-copy">
                      <h3>{coach.name}</h3>
                      <p className="sticker-coach-tagline">{coach.tagline}</p>
                      <p>{coach.description}</p>
                    </div>
                    <Bubble coach={id} text={coach.quote} className="sticker-coach-quote" />
                    <Figure art={art} sizes="(max-width: 599px) 200px, 340px" className="sticker-coach-figure" />
                  </div>
                );
              })}
            </div>
            <p className="sticker-fine sticker-coaches-fine">{coachIntro.choosing} {coachIntro.aiNote}</p>
          </div>
          <Wave into="violet" shape={1} />
        </section>

        <section id="pricing" className="sticker-pricing sticker-ground-violet" aria-labelledby="sticker-pricing-title">
          <div className="sticker-pricing-inner">
            <div className="sticker-free">
              <h2 id="sticker-pricing-title"><Accent text={freeWeek.headline} words={2} /></h2>
              <p className="sticker-free-terms">{freeWeek.terms}</p>
              <ul className="sticker-free-details">
                {freeWeek.details.map((detail) => (
                  <li key={detail}><Check aria-hidden="true" /><span>{detail}</span></li>
                ))}
              </ul>
              <p className="sticker-free-after">{freeWeek.afterwards}</p>
            </div>

            <div className="sticker-plus">
              <h3>{pricing.planName}</h3>
              <div className="sticker-plans">
                {pricing.planOrder.map((period) => {
                  const plan = pricing.plans[period];
                  return (
                    <div className={`sticker-plan sticker-plan--${period}`} key={period}>
                      <p className="sticker-plan-rate">{pricing.rateName}</p>
                      <h4>{plan.name}</h4>
                      <p className="sticker-plan-price">
                        <span className="sticker-plan-figure">{plan.price}</span>
                        <span className="sticker-plan-unit">{plan.priceSentence.slice(plan.price.length)}</span>
                      </p>
                      <p className="sticker-plan-billing">{plan.billing}</p>
                      {plan.approxMonthly && <p className="sticker-plan-approx">{plan.approxMonthly}</p>}
                      <p className="sticker-plan-standard">{plan.standardRateSentence}</p>
                    </div>
                  );
                })}
              </div>
              <ul className="sticker-plus-includes">
                {pricing.includes.map((item) => (
                  <li key={item}><Check aria-hidden="true" /><span>{item}</span></li>
                ))}
              </ul>
              <p className="sticker-fine">{pricing.foundingRateNote}</p>
              <p className="sticker-fine">{pricing.purchase} {pricing.cancellation} {pricing.currency}</p>
            </div>

            <div className="sticker-needs">
              <h3>{labels.whatYouNeed}</h3>
              <ul>
                {requirements.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="sticker-fine">{requirements.notes.join(' ')}</p>
            </div>
          </div>
          <Wave into="cream" shape={2} />
        </section>

        <section id="faq" className="sticker-faq sticker-ground-cream" aria-labelledby="sticker-faq-title">
          <div className="sticker-faq-inner">
            <div className="sticker-section-head sticker-faq-head">
              <h2 id="sticker-faq-title"><Accent text={faqIntro.headline} words={3} /></h2>
              <p>{faqIntro.description}</p>
              <p className="sticker-faq-contact">
                {faqContact.prompt.split(faqContact.email)[0]}
                <a href={`mailto:${faqContact.email}`}>{faqContact.email}</a>
                {faqContact.prompt.split(faqContact.email)[1]}
              </p>
            </div>
            <div className="sticker-faq-groups">
              {faqCategories.map((category) => (
                <div className="sticker-faq-group" key={category.id}>
                  <h3>{category.label}</h3>
                  {category.items.map((item) => (
                    <details className="sticker-faq-item" key={item.id}>
                      <summary>
                        <span>{item.question}</span>
                        <Plus aria-hidden="true" />
                      </summary>
                      <div className="sticker-faq-answer">
                        <p>{item.answer}</p>
                        {item.link && <p><Link to={item.link.href}>{item.link.label}</Link></p>}
                      </div>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <Wave into="violet" shape={0} flip />
        </section>

        <section className="sticker-closing sticker-ground-violet" aria-labelledby="sticker-closing-title" data-sticker-reveal="">
          <div className="sticker-closing-inner">
            <Figure art={figures.closingReed} sizes={FIGURE_SIZES} className="sticker-closing-figure sticker-closing-figure--reed" />
            <div className="sticker-closing-copy">
              <h2 id="sticker-closing-title"><Accent text={positioning.closingLine} words={2} /></h2>
              <p className="sticker-closing-lede">{positioning.headlines.readyWhenYouAre}</p>
              <div className="sticker-closing-ask">
                <div className="sticker-closing-cta" ref={closingAsk}>
                  <AppStoreLink className="sticker-cta">{calls.download}</AppStoreLink>
                </div>
                <p className="sticker-hero-free">
                  <strong>{freeWeek.headline}</strong> {freeWeek.terms}
                </p>
              </div>
            </div>
            <Figure art={figures.closingIris} sizes={FIGURE_SIZES} className="sticker-closing-figure sticker-closing-figure--iris" />
          </div>
        </section>
      </main>

      <footer className="sticker-footer">
        <div className="sticker-footer-inner">
          <div className="sticker-footer-brand">
            <p className="sticker-wordmark sticker-wordmark--footer"><span className="sticker-mark" role="img" aria-label={brand.name} /></p>
            <p>{positioning.statement} {positioning.availability}</p>
            <p><a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a></p>
          </div>
          <nav className="sticker-footer-nav" aria-label={labels.footerNav}>
            {footerNav.map((group) => (
              <div className="sticker-footer-group" key={group.title}>
                <p className="sticker-footer-title">{group.title}</p>
                <ul>
                  {group.links.map((link) => {
                    const external = /^https?:/.test(link.href);
                    return (
                      <li key={`${group.title}-${link.label}`}>
                        <a href={link.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{link.label}</a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          <div className="sticker-footer-legal">
            <ul>
              {legalNav.map(({ label, href }) => <li key={href}><Link to={href}>{label}</Link></li>)}
            </ul>
            <p>© {year} {brand.name}. {labels.rights}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
