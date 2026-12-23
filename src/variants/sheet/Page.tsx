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
import { heads } from './figures';
import { Badge, Bubble, Burst, Coach, Phone, Sticker } from './parts';
import { useStickers } from './useStickers';
import './sheet.css';

/** `sizes` for art that fills the share of the board given for phones, tablets and wider. */
const share = (narrow: number, middle: number, wide: number) => `(max-width: 599px) ${narrow}vw, (max-width: 999px) ${middle}vw, ${wide}vw`;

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
            <h1 className="sheet-lettering sheet-at-title">{positioning.statement}</h1>
            <div className="sheet-at-ask" ref={heroAsk}><AppStoreLink className="sheet-cta">{calls.download}</AppStoreLink></div>
            <Burst spot="free">{labels.freeWeek[0]} <small>{labels.freeWeek[1]}</small></Burst>
            <Phone spot="loop" screen={loopWorkoutSetIris} eager sizes={share(47, 26, 20)}>
              <Callout x={84} y={74} point="down">{labels.voiceRing}</Callout>
              <Callout x={14} y={86} point="up">{labels.voiceReps}</Callout>
            </Phone>
            <Coach spot="irisHero" className="iris-hero" sizes={share(42, 27, 21)} />
            <Bubble spot="says-voice" from="iris" tail="down-left">{lines.voice}</Bubble>
          </section>

          <section id="how-it-works" className="sheet-scene sheet-how" aria-label={sections['how-it-works'].label}>
            <h2 className="sheet-lettering sheet-at-plan">{getCapability('plan').headline}</h2>
            <Phone spot="program" screen={captureProgramPushReed} sizes={share(42, 26, 17)}>
              <Callout x={36} y={16.5} point="up">{labels.planDays}</Callout>
            </Phone>
            <Bubble spot="says-short" from="you" tail="right">{lines.planYou}</Bubble>
            <Bubble spot="says-done" from="reed" tail="left">{lines.planReed}</Bubble>

            <h2 className="sheet-lettering sheet-at-form">{getCapability('form').headline}</h2>
            <Phone spot="camera" screen={captureWorkoutSetReedCamera} sizes={share(42, 28, 17)}>
              <Callout x={74} y={23} point="right">{labels.formCamera}</Callout>
            </Phone>
            <Coach spot="reedForm" className="reed-form" sizes={share(44, 27, 18)} />
            <Bubble spot="says-form" from="reed" tail="down-right">{lines.form}</Bubble>

            <h2 className="sheet-lettering sheet-at-log">{getCapability('logging').headline}</h2>
            <Bubble spot="says-log" from="you" tail="down-right">{lines.logYou}</Bubble>
            <Coach spot="reedLog" className="reed-log" sizes={share(40, 22, 14)} />
            <Sticker spot="sets" backing={<span className="sheet-sets-back" />}>
              <ul className="sheet-sets">
                {sets.map(({ name, target, logged }) => (
                  <li key={name} data-logged={logged ? '' : undefined}>
                    <span>{name}</span> <b>{target}</b>
                    {logged && <em>{labels.logged}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4.5 4.5L19 7.5" /></svg></em>}
                  </li>
                ))}
              </ul>
            </Sticker>

            <h2 className="sheet-lettering sheet-at-track">{getCapability('tracking').headline}</h2>
            <Sticker spot="chart" backing={<span className="sheet-chart-back" />}>
              <div className="sheet-chart">
                <p>{labels.liftName}</p>
                <svg viewBox="0 0 200 74" aria-hidden="true">
                  <path d="M20 58 100 40 180 18" />
                  <circle cx="20" cy="58" r="8" /><circle cx="100" cy="40" r="8" /><circle cx="180" cy="18" r="11" />
                </svg>
                <ol>{labels.lifts.map((lift) => <li key={lift}>{lift}</li>)}</ol>
              </div>
            </Sticker>
            <Burst spot="record">{labels.record}</Burst>

            <h2 className="sheet-lettering sheet-at-contact">{getCapability('contact').headline}</h2>
            <Coach spot="irisTexts" className="iris-texts" sizes={share(38, 26, 14)} />
            <Phone spot="thread" screen={<MessagesThread coach="iris" lines={thread} animate />} sizes={share(50, 34, 19)} />
            {plusTag && <p className="sheet-tag sheet-at-plus">{plusTag}</p>}
            <Sticker spot="call" backing={<span className="sheet-call-back" />}>
              <p className="sheet-call">
                <img src={heads.caller.still.sm.src} width={heads.caller.still.sm.width} height={heads.caller.still.sm.height} alt="" loading="lazy" decoding="async" draggable={false} />
                <span>{labels.calling}</span>
                <svg className="sheet-decline" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 14.8c-.8-1-.7-2.4.3-3.2 4.700-3.700 11.700-3.700 16.400 0 1 .8 1.100 2.200.3 3.200l-.9 1.100c-.4.5-1.100.6-1.600.3l-2.500-1.400c-.5-.3-.7-.8-.6-1.300l.2-1.300c-2-.7-4.200-.7-6.200 0l.2 1.300c.1.5-.1 1-.6 1.300L6 16.200c-.5.3-1.200.2-1.600-.3Z" /></svg>
                <svg className="sheet-accept" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.600 3.800 8.500 3.400c.6-.1 1.100.2 1.300.7l1.100 2.700c.2.5.1 1-.3 1.400L9.500 9.300c.9 1.900 2.400 3.400 4.300 4.300l1.100-1.200c.3-.4.9-.5 1.400-.3l2.700 1.100c.5.2.8.7.7 1.300l-.4 1.900c-.2.9-1 1.600-1.900 1.600C10.800 18 5 12.200 5 5.700c0-.9.700-1.700 1.600-1.900Z" /></svg>
              </p>
            </Sticker>
          </section>

          <section id="coaches" className="sheet-scene sheet-coaches">
            <h2 className="sheet-lettering">{coachIntro.headline}</h2>
            <p className="sheet-line">{coachIntro.description}</p>
            <div className="sheet-badges">{coachOrder.map((id) => <Badge key={id} coach={id} />)}</div>
          </section>

          <section id="pricing" className="sheet-scene sheet-pricing">
            <h2 className="sheet-lettering">{freeWeek.headline}</h2>
            <p className="sheet-line">{freeWeek.terms}</p>
            <h3 className="sheet-plus">{pricing.planName}</h3>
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
            <p className="sheet-small">{pricing.smallPrint}</p>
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
            <h2 className="sheet-lettering" id="sheet-closing-line">{positioning.closingLine}</h2>
            <div className="sheet-pair">
              <Coach spot="irisClosing" className="iris-closing" sizes={share(40, 24, 16)} />
              <Coach spot="reedClosing" className="reed-closing" sizes={share(40, 24, 16)} />
            </div>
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
