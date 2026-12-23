import { useState, type CSSProperties, type ReactNode } from 'react';
import { coachVoices, phoneBezel, srcSet, type AppCapture, type ProductLoop } from '../../assets/kit';
import { coaches, type CoachId } from '../../content';
import { PhoneFrame, VoiceButton } from '../../landing';
import { labels } from './copy';
import { figures, heads, type FigureSpot } from './figures';

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/**
 * One die-cut sticker. Its place, width and angle are CSS (`.sheet-at-<spot>`); its shape is
 * `backing`, used twice: folded over in white where the corner peels, and as the mark left on the
 * sheet when it is picked up.
 */
export function Sticker({
  spot,
  backing,
  corner = 0.955,
  body,
  children,
}: {
  spot: string;
  backing: ReactNode;
  /** See `Figure.corner`; the default suits a card with rounded corners. */
  corner?: number;
  body?: readonly number[];
  children: ReactNode;
}) {
  return (
    <div className={`sheet-sticker sheet-at-${spot}`} data-sheet-sticker={spot} style={{ '--corner': corner } as Vars}>
      <div className="sheet-ghost" aria-hidden="true">{backing}</div>
      <div className="sheet-lift">
        <div className="sheet-front">{children}</div>
        <div className="sheet-fold" aria-hidden="true"><div className="sheet-back">{backing}</div></div>
        {body && <div className="sheet-grip" style={{ inset: body.map((side) => `${side}%`).join(' ') }} />}
      </div>
    </div>
  );
}

/** A coach. */
export function Coach({ spot, className, eager = false, sizes }: { spot: FigureSpot; className: string; eager?: boolean; sizes: string }) {
  const { art, body, corner } = figures[spot];
  const { sticker, alt } = art;
  const picture = (text: string) => (
    <img
      src={sticker.sm.src}
      srcSet={srcSet(sticker)}
      sizes={sizes}
      width={sticker.lg.width}
      height={sticker.lg.height}
      alt={text}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
    />
  );
  return <Sticker spot={className} corner={corner} body={body} backing={picture('')}>{picture(alt)}</Sticker>;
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

/** A phone, as a sticker. */
export function Phone({ spot, screen, alt, eager, sizes, children }: {
  spot: string;
  screen: AppCapture | ProductLoop | ReactNode;
  alt?: string;
  eager?: boolean;
  sizes: string;
  children?: ReactNode;
}) {
  const outline = (
    <span className="sheet-phone-back">
      <img src={phoneBezel.sticker.sm.src} width={phoneBezel.sticker.sm.width} height={phoneBezel.sticker.sm.height} style={BEZEL_BOX} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    </span>
  );
  return (
    <Sticker spot={spot} corner={0.965} backing={outline}>
      <PhoneFrame screen={screen} sticker alt={alt} eager={eager} sizes={sizes} pauseLabel={labels.pauseVideo} playLabel={labels.playVideo}>
        {children}
      </PhoneFrame>
    </Sticker>
  );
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
  const radius = index % 2 ? 37 : 46;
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
  const { name, tagline } = coaches[coach];
  const face = heads[coach];
  const head = talking ? face.talking : face.still;
  return (
    <div className={`sheet-badge sheet-at-badge-${coach}`} data-coach={coach} data-talking={talking ? '' : undefined}>
      <Sticker spot={`face-${coach}`} corner={0.853} backing={<span className="sheet-disc" />}>
        <span className="sheet-disc" />
        <img className="sheet-head" src={head.lg.src} width={head.lg.width} height={head.lg.height} alt={face.still.alt} loading="lazy" decoding="async" draggable={false} />
      </Sticker>
      <h3 className="sheet-name">{name}</h3>
      <p className="sheet-tagline">{tagline}</p>
      <p className="sheet-transcript">“{coachVoices[coach].transcript}”</p>
      <VoiceButton coach={coach} className="sheet-voice" onStateChange={(state) => setTalking(state === 'playing')} />
    </div>
  );
}
