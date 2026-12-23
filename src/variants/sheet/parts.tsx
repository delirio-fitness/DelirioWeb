import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { coachVoices, phoneBezel, srcSet, type AppCapture, type ProductLoop, type StickerArt } from '../../assets/kit';
import { coaches, type CoachId } from '../../content';
import { PhoneFrame, VoiceButton, type VoiceState } from '../../landing';
import { labels } from './copy';
import { heads, ledges, loose, type LedgeSpot, type LooseSpot } from './figures';

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const inset = (body: readonly number[]) => ({ inset: body.map((side) => `${side}%`).join(' ') });

/**
 * One die-cut sticker. Its place, width and angle are CSS (`.sheet-at-<spot>`); its shape is
 * `backing`, used twice: folded over in white where the corner peels, and as the mark left on the
 * sheet when it is picked up. `[data-grab]` is what can be grabbed, and what counts as covering things.
 */
export function Sticker({
  spot,
  backing,
  corner = 0.955,
  body,
  ratio,
  children,
}: {
  spot: string;
  backing: ReactNode;
  /** See `loose` in figures.ts; the default suits a card with rounded corners. */
  corner?: number;
  /** For art that does not fill its box: the part that can be grabbed. */
  body?: readonly number[];
  /** Height over width, where the art decides it. */
  ratio?: number;
  children: ReactNode;
}) {
  return (
    <div className={`sheet-sticker sheet-at-${spot}`} data-sheet-sticker={spot} style={{ '--corner': corner, ...(ratio ? { '--a': ratio.toFixed(4) } : {}) } as Vars}>
      <div className="sheet-ghost" aria-hidden="true">{backing}</div>
      <div className="sheet-lift" data-grab={body ? undefined : ''}>
        <div className="sheet-front">{children}</div>
        <div className="sheet-fold" aria-hidden="true"><div className="sheet-back">{backing}</div></div>
        {body && <div className="sheet-grip" data-grab="" style={inset(body)} />}
      </div>
    </div>
  );
}

function Art({ art, alt, sizes, className, style }: { art: StickerArt; alt: string; sizes: string; className?: string; style?: CSSProperties }) {
  const { sticker } = art;
  return (
    <img
      className={className}
      style={style}
      srcSet={srcSet(sticker)}
      sizes={sizes}
      width={sticker.lg.width}
      height={sticker.lg.height}
      alt={alt}
      loading="lazy"
      src={sticker.sm.src}
      decoding="async"
      draggable={false}
    />
  );
}

/** Art that is a sticker by itself: a prop, or the two coaches at the end. */
export function Loose({ spot, sizes, alt = '' }: { spot: LooseSpot; sizes: string; alt?: string }) {
  const { art, body, corner } = loose[spot];
  return (
    <Sticker spot={spot} corner={corner} body={body} ratio={art.lg.height / art.lg.width} backing={<Art art={art} alt="" sizes={sizes} />}>
      <Art art={art} alt={alt} sizes={sizes} />
    </Sticker>
  );
}

/** The coach on a sticker's top edge, placed by the kit's own contact line. */
function Ledge({ spot, sizes, alt }: { spot: LedgeSpot; sizes: string; alt?: string }) {
  const { art, body } = ledges[spot];
  return (
    <div className="sheet-ledge" style={{ aspectRatio: `${art.lg.width} / ${art.lg.height}`, '--contact': `${-art.contactY}%` } as Vars}>
      <Art art={art} alt={alt ?? art.alt} sizes={sizes} />
      <div className="sheet-ledge-grip" data-grab="" style={inset(body)} />
    </div>
  );
}

const { pad } = phoneBezel.sticker;
const BEZEL_BOX: CSSProperties = {
  position: 'absolute',
  left: `${(-pad / phoneBezel.width) * 100}%`,
  top: `${(-pad / phoneBezel.height) * 100}%`,
  width: `${((phoneBezel.width + 2 * pad) / phoneBezel.width) * 100}%`,
  height: `${((phoneBezel.height + 2 * pad) / phoneBezel.height) * 100}%`,
  maxWidth: 'none',
};

/** A phone, as a sticker, with a coach on its top edge if `ledge` names one. */
export function Phone({ spot, screen, eager, sizes, ledge, ledgeSizes = sizes, children }: {
  spot: string;
  screen: AppCapture | ProductLoop | ReactNode;
  eager?: boolean;
  sizes: string;
  ledge?: LedgeSpot;
  ledgeSizes?: string;
  children?: ReactNode;
}) {
  const { sm, lg } = phoneBezel.sticker;
  const leans = ledge && ledges[ledge].art.framing === 'ledge-lean';
  const outline = (
    <span className="sheet-phone-back">
      <img srcSet={srcSet({ sm, lg })} sizes={sizes} width={lg.width} height={lg.height} style={BEZEL_BOX} alt="" loading={eager ? 'eager' : 'lazy'} src={sm.src} decoding="async" draggable={false} />
    </span>
  );
  return (
    <Sticker spot={spot} corner={0.965} ratio={phoneBezel.height / phoneBezel.width} backing={outline}>
      {/* A leaning coach is behind the edge, a seated one in front with their legs over it. */}
      {ledge && leans && <Ledge spot={ledge} sizes={ledgeSizes} />}
      <PhoneFrame screen={screen} sticker eager={eager} sizes={sizes} pauseLabel={labels.pauseVideo} playLabel={labels.playVideo}>
        {children}
      </PhoneFrame>
      {ledge && !leans && <Ledge spot={ledge} sizes={ledgeSizes} />}
    </Sticker>
  );
}

/** The set cards, with Reed on top. */
export function SetCards({ sets, ledgeSizes }: { sets: readonly { name: string; target: string; logged: boolean }[]; ledgeSizes: string }) {
  return (
    <Sticker spot="sets" backing={<span className="sheet-card-back" />}>
      <ul className="sheet-sets">
        {sets.map(({ name, target, logged }) => (
          <li key={name} data-logged={logged ? '' : undefined}>
            <span>{name}</span> <b>{target}</b>
            {logged && <em>{labels.logged}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4.5 4.5L19 7.5" /></svg></em>}
          </li>
        ))}
      </ul>
      <Ledge spot="sets" sizes={ledgeSizes} />
    </Sticker>
  );
}

/**
 * Words cut out as a sticker: a fat outline that runs together into one shape. The outline is a copy
 * drawn behind (`::before`), so no line's outline covers the letters of the line above.
 */
export function Lettering({ as: Tag, className = '', tone = 'violet', id, children }: { as: 'h1' | 'h2' | 'h3'; className?: string; tone?: 'violet' | 'yellow' | 'white'; id?: string; children: string }) {
  return <Tag className={`sheet-lettering ${className}`.trim()} data-tone={tone} data-text={children} id={id}>{children}</Tag>;
}

/** Something a coach, or you, says out loud. */
export function Bubble({ spot, from, tail, children }: { spot: string; from: CoachId | 'you'; tail: 'left' | 'right' | 'down-left' | 'down-right'; children: ReactNode }) {
  return (
    <p className={`sheet-bubble sheet-at-${spot}`} data-from={from} data-tail={tail}>
      <svg className="sheet-tail" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 0C6 16 2 28-6 38 14 36 28 24 34 0Z" /></svg>
      <span className="sheet-sr">{from === 'you' ? labels.youSay : `${coaches[from].name} ${labels.says}`} </span>
      <span className="sheet-bubble-text">{children}</span>
    </p>
  );
}

const POINTS = 14;
const BURST = Array.from({ length: POINTS * 2 }, (_, index) => {
  const angle = (index / (POINTS * 2)) * 2 * Math.PI - Math.PI / 2;
  const radius = index % 2 ? 38 : 47;
  return `${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`;
}).join(' ');

/** A starburst with a couple of words on it. */
export function Burst({ spot, children }: { spot: string; children: ReactNode }) {
  const star = <svg className="sheet-star" viewBox="0 0 100 100" aria-hidden="true"><polygon points={BURST} /></svg>;
  return (
    <Sticker spot={spot} corner={0.8} backing={star} body={[8, 8, 8, 8]}>
      {star}
      <p className="sheet-burst-text">{children}</p>
    </Sticker>
  );
}

/** A coach's round badge, with their voice. The face lights up while they talk. */
export function Badge({ coach }: { coach: CoachId }) {
  const [talking, setTalking] = useState(false);
  const { name } = coaches[coach];
  const face = heads[coach];
  const head = talking ? face.talking : face.still;
  return (
    <div className={`sheet-badge sheet-badge-${coach}`} data-coach={coach} data-talking={talking ? '' : undefined}>
      <div className="sheet-face">
        <Sticker spot={`face-${coach}`} corner={0.853} backing={<span className="sheet-disc" />}>
          <span className="sheet-disc" />
          <img className="sheet-head" width={head.lg.width} height={head.lg.height} alt={face.still.alt} loading="lazy" src={head.lg.src} decoding="async" draggable={false} />
        </Sticker>
        <Lettering as="h3" className="sheet-name" tone="yellow">{name}</Lettering>
      </div>
      <div className="sheet-speech">
        <p className="sheet-transcript">{coachVoices[coach].transcript}</p>
        <VoiceButton coach={coach} className="sheet-voice" onStateChange={(state) => setTalking(state === 'playing')} />
      </div>
    </div>
  );
}

/** A telephone handset; turned over, it hangs up. */
const HANDSET = 'M6.6 3.8 8.5 3.4c.6-.1 1.100.2 1.300.7l1.100 2.700c.2.5.1 1-.3 1.400L9.500 9.300c.9 1.900 2.400 3.400 4.300 4.300l1.100-1.200c.3-.4.9-.5 1.400-.3l2.700 1.100c.5.2.8.7.7 1.300l-.4 1.900c-.2.9-1 1.600-1.900 1.600C10.800 18 5 12.200 5 5.700c0-.9.700-1.700 1.600-1.900Z';

/** Reed, ringing. Pick up and he talks: his own recorded line, the one his badge plays. */
export function Call() {
  const [state, setState] = useState<VoiceState>('idle');
  const [seconds, setSeconds] = useState(0);
  const answered = state === 'playing';

  useEffect(() => {
    if (!answered) return;
    const timer = window.setInterval(() => setSeconds((count) => count + 1), 1000);
    return () => {
      window.clearInterval(timer);
      setSeconds(0);
    };
  }, [answered]);

  const head = answered ? heads.reed.talking : heads.reed.still;
  return (
    <Sticker spot="call" backing={<span className="sheet-call-back" />}>
      <div className="sheet-call" data-call={state}>
        <img width={head.sm.width} height={head.sm.height} alt="" loading="lazy" src={head.sm.src} decoding="async" draggable={false} />
        <p>
          {answered ? labels.onCall : labels.calling}
          {answered && <span className="sheet-timer"> {`0:${String(seconds).padStart(2, '0')}`}</span>}
        </p>
        {answered && <span className="sheet-wave" aria-hidden="true"><i /><i /><i /><i /></span>}
        <VoiceButton coach="reed" className="sheet-answer" onStateChange={setState}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={HANDSET} /></svg>
        </VoiceButton>
      </div>
    </Sticker>
  );
}

/** Shows that the stickers come off, by being half off itself. There only while they can be moved. */
export function PeelHint() {
  return (
    <div aria-hidden="true">
      <Sticker spot="hint" backing={<span className="sheet-card-back" />}>
        <p className="sheet-hint">{labels.peel[0]}<br />{labels.peel[1]}</p>
      </Sticker>
    </div>
  );
}
