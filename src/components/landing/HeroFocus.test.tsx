import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HeroFocus } from './HeroFocus';
import { recordQualifiedAction } from '../../services/conversionEvents';

jest.mock('../../services/conversionEvents', () => ({ recordQualifiedAction: jest.fn() }));

/**
 * The `classic` page's only hero. It used to be one of two cells picked by
 * `HeroExperiment`, with `?hero=` compositions on top; both went when the
 * experiment moved to whole pages, so these are the cell-B cases that survived.
 */
describe('HeroFocus', () => {
  beforeEach(() => jest.mocked(recordQualifiedAction).mockClear());

  it('leads with the centred headline', () => {
    render(<HeroFocus />);
    expect(screen.getByRole('heading')).toHaveAttribute('id', 'hero-focus-title');
    expect(screen.getByRole('heading', { name: /get fit and stay fit without the planning/i })).toBeInTheDocument();
  });

  it('uses a static background image, not a video', () => {
    const { container } = render(<HeroFocus />);
    expect(container.querySelector('.d3-hero-image')).toBeInstanceOf(HTMLImageElement);
    expect(container.querySelector('video')).not.toBeInTheDocument();
  });

  it('states the free week in the app’s own words, and nothing that makes it an App Store trial', () => {
    render(<HeroFocus />);
    const reassurance = screen.getByText(/on iphone/i);
    expect(reassurance).toHaveTextContent('Your first week is on us. Free for 7 days. No payment collected.');
    expect(reassurance).not.toHaveTextContent(/trial|card|cancel/i);
    expect(screen.getByText('YOUR PLAN / VOICE COACHING / FORM CHECKS / TEXTS AND CALLS')).toBeInTheDocument();
  });

  /**
   * Every route to the store goes through `AppStoreLink`, which is what
   * attaches `data-cta` and the conversion. A hero CTA with the right href and
   * no `data-cta` would be a link that converts silently.
   */
  it('sends its single call to action to the App Store, tracked', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeroFocus />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    const cta = screen.getByRole('link', { name: 'DOWNLOAD THE APP' });
    expect(cta).toHaveAttribute('href', '/app');
    expect(cta).toHaveAttribute('data-cta', 'store');
    expect(container.querySelector('[href*="apps.apple.com"]')).toBeNull();

    await user.click(cta);
    expect(recordQualifiedAction).toHaveBeenCalledWith('store_click');
  });

  it('keeps product screenshots, and anything called a quiz, out of the hero', () => {
    const { container } = render(<HeroFocus />);
    expect(container.querySelector('.d3-iphone-frame')).not.toBeInTheDocument();
    expect(container.querySelector('.d3-hero-questionnaire-action')).not.toBeInTheDocument();
    expect(screen.queryByText(/quiz/i)).not.toBeInTheDocument();
  });
});
