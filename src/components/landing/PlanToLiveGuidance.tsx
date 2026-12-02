import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import workoutPlan from '../../images/appScreenshots/workoutPlan.png';
import clickStart from '../../images/appScreenshots/clickStart.png';
import inSession from '../../images/appScreenshots/see-the-rep/v4/image.png';
import midSetVoiceCoaching from '../../images/appScreenshots/midSetVoiceCoaching.png';
import coachIMessageThread from '../../images/appScreenshots/coachIMessageThread.png';
import postWorkoutText from '../../images/appScreenshots/postWorkoutText.png';
import startGenerated from '../../assets/images/planJourney/generated/start/v1/image.jpg';
import repGenerated from '../../assets/images/planJourney/generated/see-the-rep/v2/image.jpg';
import keepGoingGenerated from '../../assets/images/planJourney/generated/keep-going/v2/image.jpg';
import { AppStoreLink } from './AppStoreLink';
import { PhoneScreenshotFrame } from './PhoneScreenshotFrame';
import { CoachCapabilityCollage } from './CoachCapabilityCollage';
import { Logo } from '../logo';
import { calls, coachContact, coachIntro, freeWeek, getCapability, positioning } from '../../content';

const plan = getCapability('plan');
const voice = getCapability('voice');
const form = getCapability('form');

/**
 * The five chapters. Headlines and body copy come from `src/content`; the
 * chapter labels, imagery and alt text belong to this carousel.
 */
const sequence = [
  {
    number: '01', label: 'MEET YOUR COACH', detail: 'IRIS AND REED', image: midSetVoiceCoaching,
    imageAlt: 'Delirio workout screen during a rest, with a tip from Reed',
    v2Photo: { shape: 'square', src: keepGoingGenerated, alt: 'A woman checking in with her coach during a strength workout at home' },
    heading: positioning.statement,
    body: `${positioning.summary} ${coachIntro.pair}`,
    coachCollage: true,
  },
  {
    number: '02', label: 'PLAN', detail: 'BUILT AROUND YOU', image: workoutPlan,
    imageAlt: 'A Delirio training plan in the app',
    heading: plan.headline,
    body: plan.description,
    downloadCta: true,
  },
  {
    number: '03', label: 'TRAIN', detail: 'COACHED BY VOICE', image: clickStart,
    imageAlt: 'The day’s exercises in Delirio, ready to start',
    v2Photo: { shape: 'square', src: startGenerated, alt: 'A woman starting a strength workout at home' },
    heading: voice.headline,
    body: voice.description,
  },
  {
    number: '04', label: 'FORM', detail: 'CHECKS ON CAMERA', image: inSession,
    imageAlt: 'A Delirio workout screen during a goblet squat, with the camera view in the corner',
    v2Photo: { shape: 'portrait', src: repGenerated, alt: 'A man performing a controlled goblet squat while following coaching at home' },
    heading: form.headline,
    body: form.description,
  },
  {
    number: '05', label: 'PICK IT UP', detail: 'YOUR COACH FOLLOWS UP', image: coachIMessageThread, secondaryImage: postWorkoutText,
    imageAlt: 'An iMessage conversation with Iris, for Delirio Plus members',
    secondaryImageAlt: 'A conversation with Iris in the Delirio app chat',
    heading: positioning.continuity.headline,
    body: positioning.continuity.description,
    channelNote: { title: coachContact.headline, body: coachContact.messagingShort },
  },
] as const;

const SEQUENCE_INTERVAL_MS = 6000;

export function PlanToLiveGuidance() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progressCycle, setProgressCycle] = useState(0);
  const activeIndexRef = useRef(0);
  const intervalRef = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activateStage = useCallback((index: number) => {
    activeIndexRef.current = index;
    setActiveIndex(index);
    setProgressCycle((cycle) => cycle + 1);
  }, []);

  const startSequence = useCallback(() => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      intervalRef.current = null;
      return;
    }

    intervalRef.current = window.setInterval(() => {
      activateStage((activeIndexRef.current + 1) % sequence.length);
    }, SEQUENCE_INTERVAL_MS);
  }, [activateStage]);

  const selectStage = (index: number) => {
    activateStage(index);
    startSequence();
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    startSequence();

    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, [startSequence]);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || window.innerWidth > 760 || typeof menu.scrollTo !== 'function') return;

    const activeButton = menu.querySelector<HTMLButtonElement>('.is-active');
    if (!activeButton) return;

    const centeredLeft = activeButton.offsetLeft - (menu.clientWidth - activeButton.clientWidth) / 2;
    menu.scrollTo({
      left: Math.max(0, centeredLeft),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [activeIndex]);

  const activeStage = sequence[activeIndex];
  const activePhoto = 'v2Photo' in activeStage ? activeStage.v2Photo : undefined;
  const secondaryImage = 'secondaryImage' in activeStage ? activeStage.secondaryImage : undefined;
  const secondaryImageAlt = 'secondaryImageAlt' in activeStage ? activeStage.secondaryImageAlt : undefined;
  const channelNote = 'channelNote' in activeStage ? activeStage.channelNote : undefined;
  const coachCollage = 'coachCollage' in activeStage && activeStage.coachCollage;
  const backgroundImage = activePhoto?.src ?? activeStage.image;

  return (
    <section
      id="how-it-works"
      className="d3-plan-live"
      data-theme="light"
      aria-labelledby="plan-live-title"
    >
      <div className="d3-plan-live-background" key={`background-${activeIndex}`} aria-hidden="true">
        <img src={backgroundImage} alt="" />
      </div>
      <div className="d3-plan-live-canvas">
        <div ref={menuRef} className="d3-plan-live-menu" aria-label="Product journey chapters">
          {sequence.map((stage, index) => (
            <button
              className={index === activeIndex ? 'is-active' : index < activeIndex ? 'is-complete' : ''}
              key={stage.number}
              type="button"
              aria-pressed={index === activeIndex}
              aria-current={index === activeIndex ? 'step' : undefined}
              data-progress-cycle={index === activeIndex ? progressCycle % 2 : undefined}
              style={{ '--sequence-duration': `${SEQUENCE_INTERVAL_MS}ms` } as CSSProperties}
              onClick={() => selectStage(index)}
            >
              <span><strong>{stage.label}</strong><small>{stage.detail}</small></span>
            </button>
          ))}
        </div>

        <div className="d3-plan-live-editorial">
          <div className="d3-sequence-content" key={activeIndex} aria-live="polite">
            <h2 id="plan-live-title">
              <span>{activeStage.heading.toUpperCase()}</span>
            </h2>
            <p className="d3-plan-live-body">{activeStage.body}</p>
            {'downloadCta' in activeStage && activeStage.downloadCta && (
              <div className="d3-plan-live-quiz">
                <AppStoreLink>{calls.download.toUpperCase()}</AppStoreLink>
                <small>{freeWeek.headline}</small>
              </div>
            )}
          </div>
        </div>

        <div className="d3-plan-live-stage" aria-live="polite">
          <div className={`d3-plan-live-capture${activePhoto ? ` d3-plan-live-capture--photo is-${activePhoto.shape}` : ''}${secondaryImage ? ' d3-plan-live-capture--channels' : ''}${coachCollage ? ' d3-plan-live-capture--coach-collage' : ''}`} key={`capture-${activeIndex}`}>
            {coachCollage ? (
              <CoachCapabilityCollage />
            ) : secondaryImage ? (
              <>
                <aside className="d3-plan-live-channel-note" aria-label="How to message your coach">
                  <span className="d3-plan-live-notification-icon" aria-hidden="true">
                    <Logo color="black" width="18" height="25" />
                  </span>
                  <span className="d3-plan-live-notification-copy">
                    <span className="d3-plan-live-notification-meta">
                      <strong>Delirio</strong>
                      <time>NOW</time>
                    </span>
                    <b>{channelNote?.title}</b>
                    <span>{channelNote?.body}</span>
                  </span>
                </aside>
                <div className="d3-plan-live-channel-phones">
                  <div className="d3-plan-live-channel-phone is-app">
                    <PhoneScreenshotFrame src={secondaryImage} alt={secondaryImageAlt ?? ''} />
                  </div>
                  <div className="d3-plan-live-channel-phone is-imessage">
                    <PhoneScreenshotFrame src={activeStage.image} alt={activeStage.imageAlt} />
                  </div>
                </div>
              </>
            ) : activePhoto ? (
              <div className="d3-plan-live-photo-scene">
                <img className="d3-plan-live-photo" src={activePhoto.src} alt={activePhoto.alt} />
                <div className="d3-plan-live-screen-overlay">
                  <PhoneScreenshotFrame src={activeStage.image} alt={activeStage.imageAlt} />
                </div>
              </div>
            ) : (
              <PhoneScreenshotFrame src={activeStage.image} alt={activeStage.imageAlt} />
            )}
          </div>
        </div>
      </div>

    </section>
  );
}
