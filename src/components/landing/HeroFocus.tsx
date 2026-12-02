import heroImage from '../../assets/images/hero/supplied/park-dumbbell-curl/v1/image.jpg';
import { calls, freeWeek, positioning } from '../../content';
import heroText from './heroText.json';
import { AppStoreLink } from './AppStoreLink';
import { heroCapabilityLine } from './heroCapabilityLine';

// Words from `src/content`; only the uppercase line breaks of the headline are
// this layout's own, in `heroText.json`.
const layout = heroText.heroTextFocus;
const reassurance = `${positioning.availability} ${freeWeek.headline} ${freeWeek.terms}`;

/**
 * The `classic` page's hero: one centred column, short copy, and a single
 * oversized download button. Nothing competes with it — no typewriter, no
 * product screenshot. It was cell B of the old hero experiment; the other cell
 * (`HeroV3`, `?v=a`) and the `?hero=` design-review compositions were deleted
 * when the experiment moved to whole pages (`src/variants`), so this is the
 * only hero the page has.
 */
export function HeroFocus() {
  return (
    <section className="d3-hero d3-hero--focus" aria-labelledby="hero-focus-title">
      <img className="d3-hero-image" src={heroImage} alt="" aria-hidden="true" decoding="sync" fetchPriority="high" />
      <div className="d3-hero-focus-scrim" aria-hidden="true" />
      <div className="d3-hero-focus-content">
        <p className="d3-hero-focus-capabilities">{heroCapabilityLine}</p>
        <h1 id="hero-focus-title">
          <span className="d3-visually-hidden">{positioning.headlines.withoutThePlanning}</span>
          <span aria-hidden="true">
            {layout.heading.lines.map((line, index) => (
              <span key={line}>
                {index > 0 && <br />}
                {line}
              </span>
            ))}
          </span>
        </h1>
        <p className="d3-hero-focus-support">{positioning.summary}</p>
        <AppStoreLink className="d3-hero-focus-action">
          {calls.download.toUpperCase()}
        </AppStoreLink>
        <p className="d3-hero-focus-reassurance">{reassurance}</p>
      </div>
    </section>
  );
}
