import { coaches, type CoachId } from '../../content';
import {
  irisHeadHappy,
  irisHeadListening,
  irisHeadNeutral,
  irisHeadOnPhone,
  reedHeadHappy,
  reedHeadListening,
  reedHeadNeutral,
  reedHeadOnPhone,
  type CoachHead,
} from '../../assets/kit';
import { copy, type Exchange, type Line } from './copy';

export type Mood = CoachHead['expression'];

const HEADS: Record<CoachId, Record<Mood, CoachHead>> = {
  iris: { neutral: irisHeadNeutral, happy: irisHeadHappy, listening: irisHeadListening, 'on-phone': irisHeadOnPhone },
  reed: { neutral: reedHeadNeutral, happy: reedHeadHappy, listening: reedHeadListening, 'on-phone': reedHeadOnPhone },
};

/** A coach's head, decorative: who is speaking is always said in text beside it. */
export function Head({
  coach,
  mood = 'neutral',
  size,
  eager = false,
  className = 'thread-avatar',
}: {
  coach: CoachId;
  mood?: Mood;
  size: number;
  eager?: boolean;
  className?: string;
}) {
  const head = HEADS[coach][mood];
  return (
    <img
      className={className}
      src={head.sm.src}
      srcSet={size > 128 ? `${head.sm.src} ${head.sm.width}w, ${head.lg.src} ${head.lg.width}w` : undefined}
      sizes={size > 128 ? `${size}px` : undefined}
      width={size}
      height={size}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

function speakerName(from: Line['from']): string {
  return from === 'you' ? copy.week.youName : coaches[from].name;
}

/** Splits lines into runs by speaker, so a name and a head are shown once per run. */
function runs(lines: readonly Line[]): Line[][] {
  const result: Line[][] = [];
  for (const line of lines) {
    const last = result[result.length - 1];
    if (last && last[0].from === line.from) last.push(line);
    else result.push([line]);
  }
  return result;
}

function Lines({ lines, mood, medium }: { lines: readonly Line[]; mood: Mood; medium: Exchange['medium'] }) {
  const spoken = medium !== 'chat';
  return (
    <>
      {runs(lines).map((run, runIndex) => {
        const who = run[0].from;
        const name = speakerName(who);
        return run.map((line, index) => (
          <li
            key={`${runIndex}-${index}`}
            className={`thread-line thread-line-${who === 'you' ? 'you' : 'coach'} thread-line-${who}${index === 0 ? ' thread-line-first' : ''}`}
          >
            {index === 0 && who !== 'you' && <Head coach={who} mood={mood} size={40} />}
            <p className={spoken ? 'thread-said' : 'thread-bubble'}>
              {index === 0 ? (
                <span className="thread-speaker">
                  {name}
                  {spoken && who === 'you' && (
                    <span className="thread-said-tag">, {line.typed ? copy.week.typedTag : copy.week.spokenTag}</span>
                  )}
                  <span className="thread-sr">: </span>
                </span>
              ) : (
                <span className="thread-sr">{name}: </span>
              )}
              <span className="thread-text">{line.text}</span>
            </p>
          </li>
        ));
      })}
    </>
  );
}

/**
 * One scripted exchange: a divider saying when and where, then the lines.
 * `part` renders only the lines before or after the app screen that opens out
 * in the middle of it; the divider goes with `before`.
 */
export function Thread({
  exchange,
  part = 'before',
  mood = 'neutral',
  className = '',
}: {
  exchange: Exchange;
  part?: 'before' | 'after';
  mood?: Mood;
  className?: string;
}) {
  const coachName = coaches[exchange.coach].name;
  const lines = exchange[part];
  if (lines.length === 0) return null;
  const label = copy.week.exchangeLabel(coachName, exchange.where, exchange.when);
  return (
    <div className={`thread-exchange thread-exchange-${exchange.medium} thread-exchange-${exchange.coach} ${className}`}>
      {part === 'before' && (
        <p className="thread-divider">
          <span className="thread-divider-example">{copy.week.exampleTag}</span>
          <span className="thread-divider-when">{exchange.when},</span>
          <span className="thread-divider-where">{exchange.where}</span>
        </p>
      )}
      {part === 'before' && exchange.medium === 'call' && (
        <div className="thread-ring">
          <span className="thread-ring-head" aria-hidden="true">
            <Head coach={exchange.coach} mood="on-phone" size={64} className="thread-ring-img" />
          </span>
          <p className="thread-ring-label">{copy.week.callingLabel(coachName)}</p>
        </div>
      )}
      <ol className="thread-lines" aria-label={part === 'before' ? label : `${label}, continued`}>
        <Lines lines={lines} mood={exchange.medium === 'call' ? 'listening' : mood} medium={exchange.medium} />
      </ol>
    </div>
  );
}
