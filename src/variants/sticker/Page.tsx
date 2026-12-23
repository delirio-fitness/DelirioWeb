import { Check, Plus } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  captureCallReed,
  captureExerciseHistoryIris,
  captureProgramPushReed,
  captureRestIris,
  captureWorkoutSetReedCamera,
  loopWorkoutSetIris,
} from '../../assets/kit';
import {
  brand,
  calls,
  coachIntro,
  coachOrder,
  coachReplies,
  coaches,
  faqContact,
  faqIntro,
  faqItems,
  footerNav,
  freeWeek,
  getCapability,
  getCoachChannel,
  legalNav,
  positioning,
  pricing,
  primaryNav,
  sections,
  type CapabilityId,
} from '../../content';
import {
  AppStoreLink,
  Callout,
  headerCtaVisibility,
  MessagesThread,
  PhoneFrame,
  useAskOnScreen,
  usePastHeroCta,
} from '../../landing';
import { bubbles, callouts, labels, setCards, steps, thread } from './copy';
import { figures, ledges } from './figures';
import { Accent, Bubble, Burst, CoachAnswer, Figure, OnEdge, Scene, sizesFor, useStickerReveal, Wave } from './parts';
import './sticker.css';

/** "No card needed.", the half of the terms the headline beside it does not say. */
const NO_CARD = freeWeek.terms.slice(freeWeek.terms.indexOf('. ') + 2);
const FOLLOW = footerNav.find((group) => group.title === 'Follow')?.links ?? [];
const NOT_TODAY = coachReplies[0];
/** One list in portrait, two cards side by side in landscape. */
const FAQ_HALVES = [faqItems.slice(0, Math.ceil(faqItems.length / 2)), faqItems.slice(Math.ceil(faqItems.length / 2))];

/** A capability's headline and its one sentence. */
function Words({ id, accent }: { id: CapabilityId; accent: number }) {
  const { headline, description } = getCapability(id);
  return (
    <div className="sticker-words">
      <h2 id={`sticker-${id}`}><Accent text={headline} words={accent} /></h2>
      <p>{description}</p>
    </div>
  );
}

export default function StickerPage() {
  const root = useRef<HTMLDivElement>(null);
  const heroAsk = useRef<HTMLDivElement>(null);
  const closingAsk = useRef<HTMLDivElement>(null);
  const headerBar = useRef<HTMLDivElement>(null);
  useStickerReveal(root);

  // The header's link shows exactly while neither in-page one is on screen.
  // Without layout to measure (jsdom), it falls back to scroll depth.
  const pastHero = usePastHeroCta(0.6);
  const askOnScreen = useAskOnScreen(headerBar, heroAsk, closingAsk);
  const showHeaderCta = askOnScreen === null ? pastHero : !askOnScreen;

  const [beforeEmail, afterEmail] = faqContact.prompt.split(faqContact.email);

  return (
    <div className="sticker-page" ref={root}>
      <a className="sticker-skip" href="#main-content">{calls.skipToContent}</a>

      <header className="sticker-header">
        <div className="sticker-header-bar" ref={headerBar}>
          <Link className="sticker-wordmark" to="/" aria-label={labels.home}><span className="sticker-mark" aria-hidden="true" /></Link>
          <nav className="sticker-header-nav" aria-label={labels.headerNav}>
            {primaryNav.map((id) => <a key={id} href={`#${id}`}>{sections[id].label}</a>)}
          </nav>
        </div>
        <AppStoreLink className="sticker-header-cta" {...headerCtaVisibility(showHeaderCta)}>{calls.downloadShort}</AppStoreLink>
      </header>

      <main id="main-content">
        <section id="product" className="sticker-section sticker-violet sticker-hero" aria-labelledby="sticker-hero-title">
          <div className="sticker-row">
            <div className="sticker-words sticker-hero-words">
              <h1 id="sticker-hero-title"><Accent text={positioning.statement} words={3} /></h1>
              <p>{positioning.summary}</p>
              <div className="sticker-ask" ref={heroAsk}><AppStoreLink className="sticker-cta">{calls.download}</AppStoreLink></div>
              <p className="sticker-free"><strong>{freeWeek.headline}</strong> {NO_CARD}</p>
            </div>
            <Scene name="hero">
              <span className="sticker-disc" aria-hidden="true" />
              <Figure slot={figures.heroReed} />
              <PhoneFrame
                screen={loopWorkoutSetIris}
                sticker
                eager
                sizes={sizesFor(51, 21)}
                pauseLabel={labels.pauseVideo}
                playLabel={labels.playVideo}
                className="sticker-phone"
              />
              <Figure slot={figures.heroIris} />
              <span className="sticker-tag sticker-tag--reed">{coaches.reed.name}</span>
              <span className="sticker-tag sticker-tag--iris">{coaches.iris.name}</span>
            </Scene>
          </div>
          <Wave into="cream" />
        </section>

        <div id="how-it-works">
          {/* A phone rising out of the wave, Iris leaning over the top of it. */}
          <section className="sticker-section sticker-cream sticker-voice-beat" aria-labelledby="sticker-voice">
            <div className="sticker-row">
              <Words id="voice" accent={2} />
              <Scene name="voice">
                <span className="sticker-disc" aria-hidden="true" />
                <PhoneFrame screen={captureRestIris} sticker sizes={sizesFor(58, 25)} className="sticker-phone">
                  <OnEdge perch={ledges.voiceIris} boxVw={[58, 25]} />
                  <Callout x={60} y={22.5} point="left" className="sticker-callout">{callouts.next}</Callout>
                  <Callout x={50} y={72.5} point="down" className="sticker-callout">{callouts.rest}</Callout>
                </PhoneFrame>
                <Bubble coach="iris" tail="left" className="sticker-line">{bubbles.voice}</Bubble>
                <Figure slot={figures.voiceStopwatch} sceneVw={88} />
              </Scene>
            </div>
            <Wave into="violet" shape={1} />
          </section>

          {/* The camera, close up. */}
          <section className="sticker-section sticker-violet sticker-form-beat" aria-labelledby="sticker-form">
            <div className="sticker-row sticker-row--flip">
              <Words id="form" accent={2} />
              <Scene name="form">
                <span className="sticker-disc" aria-hidden="true" />
                <PhoneFrame screen={captureWorkoutSetReedCamera} sticker sizes={sizesFor(63, 38)} className="sticker-phone">
                  <Callout x={72.5} y={23} point="right" className="sticker-callout">{callouts.camera}</Callout>
                </PhoneFrame>
                <Figure slot={figures.formReed} />
                <Bubble coach="reed" tail="down-right" className="sticker-line">{bubbles.form}</Bubble>
              </Scene>
            </div>
            <Wave into="cream" shape={2} />
          </section>

          {/* Say it, and there it is: the cards beside the history they add up to. */}
          <section className="sticker-section sticker-cream sticker-pair" aria-labelledby="sticker-logging">
            <div className="sticker-pair-row">
              <div className="sticker-pair-half">
                <Words id="logging" accent={2} />
                <Scene name="logging">
                  <Bubble tail="down-right" className="sticker-line">{bubbles.logged}</Bubble>
                  <ul className="sticker-sets">
                    {setCards.map(({ set, load, done }) => (
                      <li key={set} className={done ? 'sticker-set sticker-set--done' : 'sticker-set'}>
                        {done && <OnEdge perch={ledges.loggingReed} boxVw={[94, 38]} />}
                        <span className="sticker-set-load"><span>{set}</span> {load}</span>
                        <span className="sticker-set-state">{done ? labels.logged : labels.log}{done && <Check aria-hidden="true" />}</span>
                      </li>
                    ))}
                  </ul>
                </Scene>
              </div>
              <div className="sticker-pair-half" role="group" aria-labelledby="sticker-tracking">
                <Words id="tracking" accent={2} />
                <Scene name="tracking">
                  <PhoneFrame screen={captureExerciseHistoryIris} sticker sizes={sizesFor(52, 21)} className="sticker-phone">
                    <Callout x={70} y={26.5} point="up" className="sticker-callout">{callouts.target}</Callout>
                  </PhoneFrame>
                  <ol className="sticker-steps">
                    {steps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                  <Figure slot={figures.trackingIris} sceneVw={42} />
                  <Figure slot={figures.trackingTrophy} sceneVw={42} />
                  <Burst lines={labels.record} />
                </Scene>
              </div>
            </div>
            <Wave into="violet" />
          </section>

          <section className="sticker-section sticker-violet sticker-plan-beat" aria-labelledby="sticker-plan">
            <div className="sticker-row">
              <Words id="plan" accent={2} />
              <Scene name="plan">
                <span className="sticker-disc" aria-hidden="true" />
                <PhoneFrame screen={captureProgramPushReed} sticker sizes={sizesFor(58, 22)} className="sticker-phone">
                  <Callout x={34} y={16.5} point="up" className="sticker-callout">{callouts.days}</Callout>
                  <Callout x={72} y={53.5} point="right" className="sticker-callout">{callouts.sets}</Callout>
                </PhoneFrame>
                <Figure slot={figures.planReed} />
                <Bubble coach="reed" tail="down-right" className="sticker-line">{bubbles.plan}</Bubble>
              </Scene>
            </div>
            <Wave into="cream" shape={1} />
          </section>

          <section className="sticker-section sticker-cream sticker-contact-beat" aria-labelledby="sticker-contact">
            <div className="sticker-row">
              <Words id="contact" accent={3} />
              <Scene name="contact">
                <span className="sticker-disc" aria-hidden="true" />
                <PhoneFrame
                  screen={<MessagesThread coach="iris" lines={thread} stamp={labels.stamp} animate startAt={3} className="sticker-thread" />}
                  sticker
                  sizes={sizesFor(60, 21)}
                  className="sticker-phone sticker-phone--texts"
                >
                  <OnEdge perch={ledges.textsIris} boxVw={[57, 22]} />
                </PhoneFrame>
                <PhoneFrame screen={captureCallReed} sticker sizes={sizesFor(42, 22)} className="sticker-phone sticker-phone--calls">
                  <OnEdge perch={ledges.callsReed} boxVw={[42, 22]} />
                </PhoneFrame>
                <span className="sticker-tag sticker-tag--plus">{getCoachChannel('imessage').plusTag}</span>
              </Scene>
            </div>
            <Wave into="violet" shape={2} />
          </section>
        </div>

        <section id="coaches" className="sticker-section sticker-violet sticker-coaches" aria-labelledby="sticker-coaches-title">
          <div className="sticker-row">
            <div className="sticker-words">
              <h2 id="sticker-coaches-title"><Accent text={coachIntro.headline} words={3} /></h2>
              <p>{coachIntro.description}</p>
            </div>
            <Scene name="coaches">
              <Bubble tail="right" className="sticker-question">{NOT_TODAY.you}</Bubble>
              {coachOrder.map((id) => (
                <CoachAnswer key={id} coach={id} reply={NOT_TODAY.replies[id]} slot={id === 'iris' ? figures.coachIris : figures.coachReed} />
              ))}
            </Scene>
          </div>
          <Wave into="cream" />
        </section>

        <section id="pricing" className="sticker-section sticker-cream sticker-pricing" aria-labelledby="sticker-pricing-title">
          <div className="sticker-row">
            <div className="sticker-words">
              <h2 id="sticker-pricing-title"><Accent text={freeWeek.headline} words={3} /></h2>
              <p>{freeWeek.how}</p>
            </div>
            <div className="sticker-plus">
              <Burst lines={labels.free} />
              <h3>{pricing.planName}</h3>
              <div className="sticker-plans">
                {pricing.planOrder.map((period) => {
                  const plan = pricing.plans[period];
                  return (
                    <div className="sticker-plan" key={period}>
                      <p className="sticker-price">
                        <strong>{plan.price}</strong> <span>{plan.priceSentence.slice(plan.price.length + 1)}</span>
                      </p>
                      <p className="sticker-standard">{plan.standardRateSentence}</p>
                    </div>
                  );
                })}
              </div>
              <ul className="sticker-includes">
                {pricing.includes.map((item) => <li key={item}><Check aria-hidden="true" /><span>{item}</span></li>)}
              </ul>
              <p className="sticker-fine">{pricing.smallPrint}</p>
            </div>
          </div>
          <Wave into="violet" shape={1} />
        </section>

        <section id="faq" className="sticker-section sticker-violet sticker-faq" aria-labelledby="sticker-faq-title">
          <div className="sticker-row">
            <div className="sticker-words">
              <h2 id="sticker-faq-title"><Accent text={faqIntro.headline} words={1} /></h2>
              <p>{beforeEmail}<a href={`mailto:${faqContact.email}`}>{faqContact.email}</a>{afterEmail}</p>
            </div>
            <div className="sticker-questions">
              {FAQ_HALVES.map((items) => (
                <div className="sticker-questions-half" key={items[0].id}>
                  {items.map((item) => (
                    <details key={item.id}>
                      <summary><span>{item.question}</span><Plus aria-hidden="true" /></summary>
                      <div className="sticker-reply">
                        <p>{item.answer}</p>
                        {item.link && <p><Link to={item.link.href}>{item.link.label}</Link></p>}
                      </div>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <Wave into="cream" shape={2} />
        </section>

        <section className="sticker-section sticker-cream sticker-closing" aria-labelledby="sticker-closing-title">
          <div className="sticker-row">
            <div className="sticker-words">
              <h2 id="sticker-closing-title"><Accent text={positioning.closingLine} words={2} /></h2>
              <p>{positioning.closingSupport}</p>
              <div className="sticker-ask" ref={closingAsk}><AppStoreLink className="sticker-cta">{calls.download}</AppStoreLink></div>
            </div>
            <Scene name="closing">
              <Burst className="sticker-slap" />
              <Figure slot={figures.closingDuo} sceneVw={38} />
            </Scene>
          </div>
          <Wave into="violet" />
        </section>
      </main>

      <footer className="sticker-footer sticker-violet">
        <span className="sticker-mark" role="img" aria-label={brand.name} />
        <nav aria-label={labels.follow}>
          <ul>
            <li className="sticker-follow" aria-hidden="true">{labels.follow}</li>
            {FOLLOW.map(({ label, href }) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}
          </ul>
        </nav>
        <ul>
          {legalNav.map(({ label, href }) => <li key={href}><Link to={href}>{label}</Link></li>)}
        </ul>
        <p>© {new Date().getFullYear()} {brand.name}</p>
      </footer>
    </div>
  );
}
