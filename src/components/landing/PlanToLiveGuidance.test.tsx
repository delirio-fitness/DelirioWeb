import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlanToLiveGuidance } from './PlanToLiveGuidance';
import { recordQualifiedAction } from '../../services/conversionEvents';
import { freeWeek, getCapability, positioning } from '../../content';

const heading = (text: string) => text.toUpperCase();
const MEET = heading(positioning.statement);
const PLAN = heading(getCapability('plan').headline);
const FORM = heading(getCapability('form').headline);
const MISSED = heading(positioning.continuity.headline);

jest.mock('../../services/conversionEvents', () => ({ recordQualifiedAction: jest.fn() }));

describe('PlanToLiveGuidance', () => {
  beforeEach(() => jest.mocked(recordQualifiedAction).mockClear());
  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts with the coach introduction, preserves the requested chapter order, and exposes a light theme', () => {
    const { container } = render(<PlanToLiveGuidance />);
    const section = container.querySelector<HTMLElement>('.d3-plan-live');
    const menu = screen.getByLabelText('Product journey chapters');
    const chapterButtons = within(menu).getAllByRole('button');

    expect(section).toHaveAttribute('data-theme', 'light');
    expect(chapterButtons).toHaveLength(5);
    expect(chapterButtons[0]).toHaveAccessibleName(/meet your coach iris and reed/i);
    expect(chapterButtons[1]).toHaveAccessibleName(/plan built around you/i);
    expect(chapterButtons[2]).toHaveAccessibleName(/train coached by voice/i);
    expect(chapterButtons[3]).toHaveAccessibleName(/form checks on camera/i);
    expect(chapterButtons[4]).toHaveAccessibleName(/pick it up your coach follows up/i);
    expect(screen.getByRole('heading', { name: MEET })).toBeInTheDocument();
  });

  it('keeps the vertical menu, capture, and content synchronized', async () => {
    const user = userEvent.setup();
    const { container } = render(<PlanToLiveGuidance />);

    await user.click(screen.getByRole('button', { name: /form checks on camera/i }));

    expect(screen.getByRole('heading', { name: FORM })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /man performing a controlled goblet squat/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /workout screen during a goblet squat, with the camera view/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /form checks on camera/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('tablist', { name: /product experience sequence/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/see how delirio removes decisions/i)).not.toBeInTheDocument();
    expect(container.querySelector('.d3-plan-live-rule')).not.toBeInTheDocument();
  });

  it('auto-advances after a readable six-second chapter interval', () => {
    jest.useFakeTimers();
    render(<PlanToLiveGuidance />);

    expect(screen.getByRole('heading', { name: MEET })).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(6000));
    expect(screen.getByRole('heading', { name: PLAN })).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(12000));
    expect(screen.getByRole('heading', { name: FORM })).toBeInTheDocument();
  });

  it('includes missed-workout continuity as the fifth carousel stage', async () => {
    const user = userEvent.setup();
    render(<PlanToLiveGuidance />);

    await user.click(screen.getByRole('button', { name: /pick it up your coach follows up/i }));

    expect(screen.getByRole('heading', { name: MISSED })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /imessage conversation with iris, for delirio plus members/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /conversation with iris in the delirio app chat/i })).toBeInTheDocument();
    // iMessage is a Delirio Plus benefit; the note must not offer it to everyone.
    const note = screen.getByRole('complementary', { name: /how to message your coach/i });
    expect(note).toHaveTextContent(/delirio plus members can also text on imessage/i);
    expect(note).not.toHaveTextContent(/new feature/i);
    expect(screen.getByRole('button', { name: /pick it up your coach follows up/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /plan built around you/i })).toHaveClass('is-complete');
    expect(screen.getByRole('button', { name: /meet your coach iris and reed/i })).toHaveClass('is-complete');
  });

  it('resets the six-second progress interval after manual selection', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<PlanToLiveGuidance />);

    act(() => jest.advanceTimersByTime(4000));
    await user.click(screen.getByRole('button', { name: /meet your coach iris and reed/i }));
    act(() => jest.advanceTimersByTime(5999));
    expect(screen.getByRole('heading', { name: MEET })).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1));
    expect(screen.getByRole('heading', { name: PLAN })).toBeInTheDocument();
  });

  it('restarts the active rail animation without replacing the focused chapter button', async () => {
    const user = userEvent.setup();
    render(<PlanToLiveGuidance />);
    const plan = screen.getByRole('button', { name: /plan built around you/i });
    const firstCycle = plan.getAttribute('data-progress-cycle');

    await user.click(plan);

    expect(plan).toHaveFocus();
    expect(plan).toHaveAttribute('aria-current', 'step');
    expect(plan.getAttribute('data-progress-cycle')).not.toBe(firstCycle);
  });

  it('uses the consolidated photo-led design while preserving the final phone screenshot', async () => {
    const user = userEvent.setup();
    const { container } = render(<PlanToLiveGuidance />);
    const section = container.querySelector<HTMLElement>('.d3-plan-live');

    expect(section).not.toHaveAttribute('data-design-version');
    expect(container.querySelector('.d3-plan-live-backdrop')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /train coached by voice/i }));
    expect(screen.getByRole('img', { name: /woman starting a strength workout at home/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /the day’s exercises in delirio, ready to start/i }).closest('.d3-iphone-frame')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /form checks on camera/i }));
    expect(screen.getByRole('img', { name: /man performing a controlled goblet squat/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /workout screen during a goblet squat, with the camera view/i }).closest('.d3-iphone-frame')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /meet your coach iris and reed/i }));
    expect(screen.getByRole('img', { name: /woman texting her delirio coach/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /man texting his delirio coach/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /iris, a delirio ai coach/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /reed, a delirio ai coach/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /delirio coaching guidance during a workout/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /delirio coaching guidance during a workout/i }).closest('.d3-iphone-frame')).not.toBeNull();
    expect(screen.getAllByLabelText(/example conversation with iris/i)).toHaveLength(2);
    expect(screen.getByText(/my energy is lower today/i)).toBeInTheDocument();
    expect(screen.getByText(/can we keep this under 30 minutes/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /pick it up your coach follows up/i }));
    expect(screen.getAllByRole('img', { name: /conversation with iris/i })).toHaveLength(2);
  });

  it('does not start automatic progression when reduced motion is requested', () => {
    jest.useFakeTimers();
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: jest.fn(() => ({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        addListener: jest.fn(),
        removeListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    render(<PlanToLiveGuidance />);
    act(() => jest.advanceTimersByTime(9000));
    expect(screen.getByRole('heading', { name: MEET })).toBeInTheDocument();
  });

  it('introduces the coaches without offering a session to start', () => {
    render(<PlanToLiveGuidance />);

    expect(screen.getByText(/iris and reed are the two ai coaches you choose between/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /start voice session/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/talk naturally/i)).not.toBeInTheDocument();
  });

  it('offers the download from the plan chapter', async () => {
    const user = userEvent.setup();
    render(<PlanToLiveGuidance />);

    await user.click(screen.getByRole('button', { name: /plan built around you/i }));

    expect(screen.getByText(freeWeek.headline)).toBeInTheDocument();
    const cta = screen.getByRole('link', { name: 'DOWNLOAD THE APP' });
    expect(cta).toHaveAttribute('href', '/app');
    await user.click(cta);
    expect(recordQualifiedAction).toHaveBeenCalledWith('store_click');
  });
});
