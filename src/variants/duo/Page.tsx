import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { coachVoices, duoHighFive, irisHeadHappy, irisHeadNeutral, irisHeadOnPhone, reedHeadListening, reedHeadNeutral, reedHeadOnPhone, srcSet, type CoachHead } from '../../assets/kit';
import {
  brand,
  calls,
  coachIntro,
  coachOrder,
  coachReplies,
  coaches,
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
  type CoachId,
} from '../../content';
import { AppStoreLink, headerCtaVisibility, MessagesThread, PhoneFrame, useAskOnScreen, usePastHeroCta, VoiceButton, type VoiceState } from '../../landing';
import { bubbles, callouts, headlines, labels, spoken, threads, threadStamp } from './copy';
import { portraits, trophies, waiting } from './figures';
import textFont from './fonts/instrument-sans.woff2';
import voiceFont from './fonts/recursive-voice.woff2';
import { otherHost, useHandover, warm } from './handover';
import { Bubble, Figure, HostContext, Label, Ledge, Phone, Says, Stage, Sticker, useHost } from './parts';
import './duo.css';

type Hand = (next: CoachId, from: Element) => void;

const heads: Record<CoachId, CoachHead> = { iris: irisHeadNeutral, reed: reedHeadNeutral };
const speaking: Record<CoachId, CoachHead> = { iris: irisHeadHappy, reed: reedHeadListening };
/** Looking down at the phone they are texting you from. */
const texting: Record<CoachId, CoachHead> = { iris: irisHeadOnPhone, reed: reedHeadOnPhone };
const transcripts = { iris: coachVoices.iris.transcript, reed: coachVoices.reed.transcript };

/** "No card needed.", the second half of the free week's terms. */
const NO_CARD = freeWeek.terms.slice(freeWeek.terms.indexOf('. ') + 2);
const FOLLOW = footerNav.find(({ title }) => title === 'Follow')?.links ?? [];

/** The hero's two buttons. The one without the page waits in a window of their own colour. */
function HeroSwitch({ hand }: { hand: Hand }) {
  const host = useHost();
  return (
    <div className="duo-switch" role="group" aria-label={labels.pagesGroup}>
      {coachOrder.map((id) => (
        <button
          key={id}
          type="button"
          className="duo-door"
          data-voice={id}
          aria-pressed={id === host}
          onPointerEnter={() => warm(id)}
          onFocus={() => warm(id)}
          onClick={(event) => hand(id, event.currentTarget.querySelector('.duo-door-window') ?? event.currentTarget)}
        >
          {id !== host && (
            <span className="duo-door-window">
              <img src={waiting[id].sm.src} width={waiting[id].sm.width} height={waiting[id].sm.height} alt="" decoding="async" />
            </span>
          )}
          <span className="duo-door-name duo-voice" data-voice={id}>{labels.pages[id]}</span>
        </button>
      ))}
    </div>
  );
}

/** The same two buttons, small, in the header once the hero's have scrolled away. */
function HeaderSwitch({ hand, shown }: { hand: Hand; shown: boolean }) {
  const host = useHost();
  return (
    <div className="duo-mini" role="group" aria-label={labels.pagesGroup} {...(shown ? {} : { 'aria-hidden': true, style: { visibility: 'hidden' } })}>
      {coachOrder.map((id) => (
        <button
          key={id}
          type="button"
          className="duo-mini-button"
          data-voice={id}
          aria-pressed={id === host}
          aria-label={labels.pages[id]}
          tabIndex={shown ? undefined : -1}
          onPointerEnter={() => warm(id)}
          onFocus={() => warm(id)}
          onClick={(event) => hand(id, event.currentTarget)}
        >
          <img width={heads[id].sm.width} height={heads[id].sm.height} alt="" decoding="async" loading="lazy" src={heads[id].sm.src} />
        </button>
      ))}
    </div>
  );
}

/** The host on the line: their head in a window of their own colour and shape. */
function Window({ host, head, className, talking = false }: { host: CoachId; head: CoachHead; className: string; talking?: boolean }) {
  return (
    <div className={`duo-window ${className}`} data-by={host} data-voice={host} data-talking={talking ? '' : undefined}>
      <img width={head.lg.width} height={head.lg.height} alt="" decoding="async" loading="lazy" sizes="(max-width: 899px) 34vw, 14vw" srcSet={srcSet(head)} src={head.lg.src} />
    </div>
  );
}

/** The host's own voice: what they say, the button that plays it, and a window that shakes while they talk. */
function Speaker() {
  const host = useHost();
  const [state, setState] = useState<VoiceState>('idle');
  return (
    <>
      <Bubble by="host" lines={transcripts} tail="bottom-right" className="duo-hear">
        <VoiceButton key={host} coach={host} className="duo-hear-button" onStateChange={setState} />
      </Bubble>
      <Window key={host} host={host} head={speaking[host]} className="duo-speaker" talking={state === 'playing'} />
    </>
  );
}

/** Whether the hero's switch has scrolled out of view, reported by an observer, so the first paint says no. */
function useGone(target: React.RefObject<HTMLElement>) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => setGone(!entries[entries.length - 1].isIntersecting), { rootMargin: '-72px 0px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);
  return gone;
}

/** One scene of `#how-it-works`: the host's headline, one sentence of fact, and the picture. */
function Tile({ id, ground, sentence = id, flip = false, tag, stage }: {
  id: keyof typeof headlines;
  ground: 'main' | 'deep' | 'tint' | 'sun';
  /** The capability whose sentence goes under the headline. */
  sentence?: CapabilityId;
  /** Picture above the words: for a phone that hangs from the top edge. */
  flip?: boolean;
  tag?: ReactNode;
  stage: ReactNode;
}) {
  return (
    <div className={`duo-tile duo-tile--${id} duo-ground-${ground}`} data-flip={flip ? '' : undefined}>
      <div className="duo-tile-in">
        <div className="duo-tile-copy">
          <h2 className="duo-h2"><Says lines={headlines[id]} /></h2>
          <p className="duo-sentence">{getCapability(sentence).description}</p>
          {tag}
        </div>
        {stage}
      </div>
    </div>
  );
}

export default function DuoPage() {
  const { host, handed, hand } = useHandover();
  const headerBar = useRef<HTMLElement>(null);
  const heroAsk = useRef<HTMLDivElement>(null);
  const closingAsk = useRef<HTMLDivElement>(null);
  const heroStage = useRef<HTMLDivElement>(null);
  const pastHeroCta = usePastHeroCta(0.6);
  const askOnScreen = useAskOnScreen(headerBar, heroAsk, closingAsk);
  const showHeaderCta = askOnScreen === null ? pastHeroCta : !askOnScreen;
  const heroSwitchGone = useGone(heroStage);
  const other = otherHost(host);
  const imessage = getCoachChannel('imessage');
  const reply = coachReplies[0];

  return (
    <HostContext.Provider value={host}>
      <div className="duo-page" data-host={host} {...(handed ? { 'data-handed': '' } : {})}>
        <a className="duo-skip" href="#main-content">{calls.skipToContent}</a>
        {/* In the prerendered document these start the fonts with the page, not after its stylesheet. */}
        <link rel="preload" as="font" type="font/woff2" href={voiceFont} crossOrigin="" />
        <link rel="preload" as="font" type="font/woff2" href={textFont} crossOrigin="" />

        <header className="duo-header" ref={headerBar}>
          <Link className="duo-wordmark" to="/" aria-label={labels.home}><span aria-hidden="true" /></Link>
          <nav className="duo-nav" aria-label={labels.nav}>
            {primaryNav.map((id) => <a key={id} href={`#${id}`}>{sections[id].label}</a>)}
          </nav>
          <HeaderSwitch hand={hand} shown={heroSwitchGone} />
          <AppStoreLink className="duo-cta duo-cta--small" {...headerCtaVisibility(showHeaderCta)}>{calls.downloadShort}</AppStoreLink>
        </header>

        <main id="main-content">
          <section id="product" className="duo-hero duo-ground-main">
            <div className="duo-hero-copy">
              <h1 className="duo-h1 duo-voice">{positioning.statement}</h1>
              <p className="duo-sentence">{positioning.summary}</p>
              <div className="duo-ask" ref={heroAsk}><AppStoreLink className="duo-cta">{calls.download}</AppStoreLink></div>
              <p className="duo-offer"><b>{freeWeek.headline}</b> {NO_CARD}</p>
            </div>
            <div className="duo-hero-stage" ref={heroStage}>
              <Stage ratio={1.09} className="duo-stage--hero">
                <Phone slot="hero" ledge={<Ledge slot="hero" eager />}>
                  <Label lines={callouts.today} at={{ iris: { x: 34, y: 45, point: 'down' }, reed: { x: 26, y: 45, point: 'down' } }} />
                </Phone>
                <Bubble by="host" lines={bubbles.hello} tail={host === 'iris' ? 'bottom-left' : 'bottom-right'} className="duo-hello" />
                <HeroSwitch hand={hand} />
              </Stage>
            </div>
          </section>

          <section id="how-it-works" className="duo-tiles" aria-label={sections['how-it-works'].label}>
            <Tile id="plan" ground="tint" stage={(
              <Stage ratio={0.94}>
                <Phone slot="plan" ledge={<Ledge slot="plan" />}>
                  <Label lines={callouts.edit} at={{ iris: { x: 93, y: 22.5, point: 'up' }, reed: { x: 93, y: 22.5, point: 'up' } }} />
                </Phone>
                <Bubble by="host" lines={bubbles.plan} tail="right" className="duo-plan-line" />
                <Bubble by="other" lines={{ iris: bubbles.heckle.iris, reed: bubbles.heckle.reed }} tail="bottom-left" className="duo-heckle" />
                <img className="duo-heckler" data-layout-bleed-ok="" key={host} width={256} height={256} alt="" decoding="async" loading="lazy" src={heads[other].sm.src} />
              </Stage>
            )} />
            <Tile id="voice" ground="deep" flip stage={(
              <Stage ratio={0.93}>
                <Phone slot="voice">
                  <Label lines={callouts.talking} at={{ iris: { x: 81, y: 69, point: 'down' }, reed: { x: 30, y: 27, point: 'up' } }} />
                  <Label lines={callouts.target} at={{ iris: { x: 17, y: 86, point: 'up' }, reed: { x: 50, y: 72, point: 'down' } }} />
                </Phone>
                <Speaker />
              </Stage>
            )} />
            <Tile id="form" ground="main" stage={(
              <Stage ratio={0.94}>
                <Phone slot="form">
                  <Label lines={callouts.camera} at={{ iris: { x: 65, y: 20, point: 'right' }, reed: { x: 65, y: 20, point: 'right' } }} />
                </Phone>
                <Figure slot="form" />
                <Bubble by="host" lines={bubbles.form} tail="bottom-left" className="duo-form-line" />
              </Stage>
            )} />
            <Tile id="logging" ground="sun" sentence="tracking" flip stage={(
              <Stage ratio={0.86}>
                <div className="duo-card">
                  <Bubble by="you" lines={spoken} className="duo-spoken" />
                  <Sticker key={host} art={trophies[host]} sizes="(max-width: 899px) 20vw, 8vw" alt="" className="duo-trophy" />
                </div>
                <Figure slot="logging" />
                <Bubble by="host" lines={bubbles.logged} tail="bottom-left" className="duo-logged" />
              </Stage>
            )} />
            <Tile id="contact" ground="deep" tag={<p className="duo-tag"><b>{imessage.name}</b> {imessage.plusTag}</p>} stage={(
              <Stage ratio={1.3} className="duo-stage--thread">
                <div className="duo-phone duo-thread" key={`thread-${host}`} data-by={host}>
                  <PhoneFrame sticker sizes="(max-width: 899px) 62vw, 360px" screen={<MessagesThread coach={host} lines={threads[host]} stamp={threadStamp} animate startAt={2} />} />
                </div>
                <Bubble by="host" lines={bubbles.call} tail="bottom-right" className="duo-ring" />
                <Window key={host} host={host} head={texting[host]} className="duo-texting" />
              </Stage>
            )} />
          </section>

          <section id="coaches" className="duo-coaches">
            <div className="duo-coaches-head duo-ground-paper">
              <div>
                <h2 className="duo-h2 duo-voice">{coachIntro.headline}</h2>
                <p className="duo-sentence">{coachIntro.description}</p>
              </div>
              <Bubble by="you" lines={reply.you} tail="bottom-left" className="duo-prompt" />
            </div>
            {coachOrder.map((id) => (
              <div key={id} className="duo-half" data-voice={id}>
                <div className="duo-half-words">
                  <h3 className="duo-voice" data-voice={id}>{coaches[id].name}</h3>
                  <p>{coaches[id].tagline}</p>
                  <Bubble by={id} lines={reply.replies[id]} tail={id === 'iris' ? 'bottom-right' : 'bottom-left'} className="duo-reply" />
                </div>
                <Sticker art={portraits[id]} sizes="(max-width: 899px) 46vw, 24vw" className="duo-portrait" />
              </div>
            ))}
          </section>

          <div className="duo-pair">
            <section id="pricing" className="duo-pricing duo-ground-tint">
              <h2 className="duo-h2 duo-voice">{freeWeek.headline}</h2>
              <p className="duo-sentence">{freeWeek.terms} {freeWeek.how}</p>
              <div className="duo-aside">
                <img key={host} width={256} height={256} alt="" decoding="async" loading="lazy" src={heads[host].sm.src} />
                <Bubble by="host" lines={bubbles.price} tail="bottom-left" />
              </div>
              <h3 className="duo-plan-name duo-voice">{pricing.planName}</h3>
              <ul className="duo-prices">
                {pricing.planOrder.map((period) => {
                  const plan = pricing.plans[period];
                  return (
                    <li key={period}>
                      <p className="duo-price"><strong className="duo-voice">{plan.price}</strong> a {plan.unit}</p>
                      <p>{plan.standardRateSentence}</p>
                    </li>
                  );
                })}
              </ul>
              <p className="duo-small">{pricing.smallPrint}</p>
            </section>

            <section id="faq" className="duo-faq duo-ground-paper">
              <h2 className="duo-h2 duo-voice">{faqIntro.headline}</h2>
              <p className="duo-sentence duo-faq-line"><Says lines={bubbles.faq} /></p>
              <div className="duo-questions">
                {faqItems.map(({ id, question, answer, link }) => (
                  <details key={id}>
                    <summary><span>{question}</span><i aria-hidden="true" /></summary>
                    <p>{answer}</p>
                    {link && <p><Link to={link.href}>{link.label}</Link></p>}
                  </details>
                ))}
              </div>
            </section>
          </div>

          <section className="duo-closing duo-ground-main">
            <div className="duo-closing-copy">
              <h2 className="duo-h1 duo-voice">{positioning.closingLine}</h2>
              <div className="duo-ask" ref={closingAsk}><AppStoreLink className="duo-cta">{calls.download}</AppStoreLink></div>
            </div>
            <Stage ratio={1.05} className="duo-stage--closing">
              <Sticker art={duoHighFive} sizes="(max-width: 899px) 74vw, 34vw" className="duo-high-five" />
              <Bubble by="host" lines={bubbles.closing} tail={host === 'iris' ? 'bottom-right' : 'bottom-left'} className="duo-bye" />
            </Stage>
          </section>
        </main>

        <footer className="duo-footer duo-ground-deep">
          <span className="duo-wordmark"><span role="img" aria-label={brand.name} /></span>
          <nav aria-label={labels.follow}>
            <ul>
              <li className="duo-voice" aria-hidden="true">{labels.follow}</li>
              {FOLLOW.map(({ label, href }) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}
            </ul>
          </nav>
          <ul>{legalNav.map(({ label, href }) => <li key={href}><Link to={href}>{label}</Link></li>)}</ul>
          <p>© {new Date().getFullYear()} {brand.name}</p>
        </footer>
      </div>
    </HostContext.Provider>
  );
}
