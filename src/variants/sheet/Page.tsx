import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { captureProgramPushReed, captureWorkoutSetReedCamera, loopWorkoutSetIris } from '../../assets/kit';
import {
  brand,
  calls,
  coachIntro,
  coachOrder,
  faqIntro,
  faqItems,
  footerNav,
  freeWeek,
  getCapability,
  getCoachChannel,
  legalNav,
  positioning,
  pricing,
  sections,
} from '../../content';
import { AppStoreLink, Callout, headerCtaVisibility, MessagesThread, useAskOnScreen, usePastHeroCta } from '../../landing';
import { labels, lines, sets, thread } from './copy';
import { heads, loose } from './figures';
import { Badge, Bubble, Burst, Lettering, Loose, Phone, SetCards, Sticker } from './parts';
import { useSlap } from './useSlap';
import { useStickers } from './useStickers';
import './sheet.css';

/** `sizes` for art that fills the share of the board given for phones, tablets and wider. */
const share = (narrow: number, middle: number, wide: number) => `(max-width: 599px) ${narrow}vw, (max-width: 999px) ${middle}vw, ${wide}vw`;

/** A telephone handset, for the two buttons on the call. */
const HANDSET = 'M6.6 3.8 8.500 3.400c.6-.1 1.100.2 1.300.7l1.100 2.700c.2.5.1 1-.3 1.400L9.500 9.300c.9 1.900 2.400 3.400 4.300 4.300l1.100-1.200c.3-.4.9-.5 1.400-.3l2.700 1.100c.5.2.8.7.7 1.300l-.4 1.900c-.2.9-1 1.600-1.900 1.600C10.800 18 5 12.200 5 5.700c0-.9.700-1.700 1.600-1.900Z';

const follow = footerNav.find(({ title }) => title === 'Follow')?.links ?? [];
const contact = footerNav.flatMap(({ links }) => links).filter(({ href }) => href.startsWith('mailto:'));

/**
 * The whole product as one sheet of stickers: every screen, coach, label and price is a die-cut
 * sticker on a yellow backing, readable in a few seconds, and most of them can be picked up and thrown.
 *
 * The sheet is composed three times (phone, tablet, wide) in `--u`, a hundredth of its width, so each
 * composition is one picture that scales. Coordinates are in sheet.css, by spot.
 */
export default function SheetPage() {
  const headerAsk = useRef<HTMLDivElement>(null);
  const heroAsk = useRef<HTMLDivElement>(null);
  const closingAsk = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const pastHeroCta = usePastHeroCta(0.6);
  const askOnScreen = useAskOnScreen(headerAsk, heroAsk, closingAsk);
  const showHeaderCta = askOnScreen === null ? pastHeroCta : !askOnScreen;
  useStickers(page);
  useSlap(page);

  const plusTag = getCoachChannel('imessage').plusTag;

  return (
    <div className="sheet-page" ref={page}>
      <a className="sheet-skip" href="#main-content">{calls.skipToContent}</a>

      <header className="sheet-header">
        <Link className="sheet-wordmark" to="/" aria-label={labels.home}>{brand.name}</Link>
        <div className="sheet-header-ask" ref={headerAsk}>
          <AppStoreLink className="sheet-header-cta" {...headerCtaVisibility(showHeaderCta)}>{calls.downloadShort}</AppStoreLink>
        </div>
      </header>

      <main id="main-content">
        <div className="sheet-board" data-sheet-board>
          <section id="product" className="sheet-scene sheet-hero">
            <Lettering as="h1" className="sheet-at-title">{positioning.statement}</Lettering>
            <div className="sheet-at-ask" ref={heroAsk}><AppStoreLink className="sheet-cta">{calls.download}</AppStoreLink></div>
            <Burst spot="free">{labels.freeWeek[0]} <small>{labels.freeWeek[1]}</small></Burst>
            <Phone spot="loop" screen={loopWorkoutSetIris} eager sizes={share(44, 27, 20)} ledge="loop" ledgeSizes={share(34, 21, 15)}>
              <Callout x={84} y={74} point="down">{labels.voiceRing}</Callout>
              <Callout className="sheet-second-label" x={14} y={86} point="up">{labels.voiceReps}</Callout>
            </Phone>
            <Bubble spot="says-voice" from="iris" tail="left">{lines.voice}</Bubble>
            <Loose spot="kettlebell" sizes={share(24, 14, 9)} />
          </section>

          <section id="how-it-works" className="sheet-scene sheet-how" aria-label={sections['how-it-works'].label}>
            <Lettering as="h2" className="sheet-at-plan">{getCapability('plan').headline}</Lettering>
            <Phone spot="program" screen={captureProgramPushReed} sizes={share(42, 29, 21)}>
              <Callout x={36} y={16.5} point="up">{labels.planDays}</Callout>
            </Phone>
            <Bubble spot="says-short" from="you" tail="right">{lines.planYou}</Bubble>
            <Bubble spot="says-done" from="reed" tail="left">{lines.planReed}</Bubble>
            <Loose spot="bottle" sizes={share(18, 10, 7)} />

            <Lettering as="h2" className="sheet-at-form" tone="white">{getCapability('form').headline}</Lettering>
            <Phone spot="camera" screen={captureWorkoutSetReedCamera} sizes={share(44, 29, 20)}>
              <Callout x={74} y={23} point="right">{labels.formCamera}</Callout>
              <Callout className="sheet-second-label" x={79} y={72.5} point="right">{labels.formCoach}</Callout>
            </Phone>
            <Loose spot="stopwatch" sizes={share(22, 12, 8)} />

            <Lettering as="h2" className="sheet-at-log" tone="yellow">{getCapability('logging').headline}</Lettering>
            <Bubble spot="says-log" from="you" tail="down-right">{lines.logYou}</Bubble>
            <SetCards sets={sets} ledgeSizes={share(26, 17, 11)} />

            <Lettering as="h2" className="sheet-at-track">{getCapability('tracking').headline}</Lettering>
            <Sticker spot="chart" backing={<span className="sheet-card-back" />}>
              <div className="sheet-chart">
                <p>{labels.liftName}</p>
                <svg viewBox="0 0 200 74" aria-hidden="true">
                  <path d="M20 58 100 40 180 18" />
                  <circle cx="20" cy="58" r="8" /><circle cx="100" cy="40" r="8" /><circle cx="180" cy="18" r="11" />
                </svg>
                <ol>{labels.lifts.map((lift) => <li key={lift}>{lift}</li>)}</ol>
              </div>
            </Sticker>
            <Loose spot="trophy" sizes={share(26, 14, 9)} />
            <Burst spot="record">{labels.record}</Burst>

            <Lettering as="h2" className="sheet-at-contact">{getCapability('contact').headline}</Lettering>
            <Phone spot="thread" screen={<MessagesThread coach="iris" lines={thread} animate />} sizes={share(48, 31, 20)} ledge="thread" ledgeSizes={share(24, 16, 11)} />
            {plusTag && <p className="sheet-tag sheet-at-plus">{plusTag}</p>}
            <Loose spot="dumbbell" sizes={share(28, 14, 9)} />
            <Sticker spot="call" backing={<span className="sheet-call-back" />}>
              <p className="sheet-call">
                <img src={heads.caller.still.sm.src} width={heads.caller.still.sm.width} height={heads.caller.still.sm.height} alt="" loading="lazy" decoding="async" draggable={false} />
                <span>{labels.calling}</span>
                <svg className="sheet-decline" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(135 12 12)" d={HANDSET} /></svg>
                <svg className="sheet-accept" viewBox="0 0 24 24" aria-hidden="true"><path d={HANDSET} /></svg>
              </p>
            </Sticker>
          </section>

          <section id="coaches" className="sheet-scene sheet-coaches">
            <Lettering as="h2">{coachIntro.headline}</Lettering>
            <p className="sheet-line"><span>{coachIntro.description}</span></p>
            <div className="sheet-badges">{coachOrder.map((id) => <Badge key={id} coach={id} />)}</div>
          </section>

          <section id="pricing" className="sheet-scene sheet-pricing">
            <Lettering as="h2">{freeWeek.headline}</Lettering>
            <p className="sheet-line"><span>{freeWeek.terms}</span></p>
            <Loose spot="towel" sizes={share(24, 13, 8)} />
            <div className="sheet-price">
            <Lettering as="h3" className="sheet-plus" tone="yellow">{pricing.planName}</Lettering>
            <div className="sheet-plates">
              {pricing.planOrder.map((period) => {
                const { price, unit, standardRateSentence } = pricing.plans[period];
                return (
                  <p key={period} className="sheet-plate" data-plan={period}>
                    <b>{price}</b> <span>a {unit}</span> <small>{standardRateSentence}</small>
                  </p>
                );
              })}
            </div>
            </div>
            <p className="sheet-line sheet-small"><span>{pricing.smallPrint}</span></p>
          </section>
        </div>

        <div className="sheet-under">
          <div className="sheet-curl" aria-hidden="true" />
          <section id="faq" className="sheet-faq">
            <h2>{faqIntro.headline}</h2>
            <div className="sheet-questions">
              {faqItems.map(({ id, question, answer, link }) => (
                <details key={id}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                  {link && <p><Link to={link.href}>{link.label}</Link></p>}
                </details>
              ))}
            </div>
          </section>

          <section className="sheet-closing" data-sheet-board aria-labelledby="sheet-closing-line">
            <Lettering as="h2" id="sheet-closing-line">{positioning.closingLine}</Lettering>
            <Loose spot="duo" alt={loose.duo.art.alt} sizes={share(62, 42, 26)} />
            <div className="sheet-closing-ask" ref={closingAsk}><AppStoreLink className="sheet-cta">{calls.download}</AppStoreLink></div>
          </section>
        </div>
      </main>

      <footer className="sheet-footer">
        <nav aria-label={labels.footerFollow}>
          <p>{labels.footerFollow}</p>
          <ul>{follow.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
        </nav>
        <nav aria-label={labels.footerSite}>
          <ul>
            {legalNav.map(({ label, href }) => <li key={href}><Link to={href}>{label}</Link></li>)}
            {contact.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}
          </ul>
        </nav>
      </footer>
    </div>
  );
}
