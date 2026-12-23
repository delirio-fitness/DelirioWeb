import { act, fireEvent, render, screen } from '@testing-library/react';
import { coachVoices } from '../assets/kit';
import { coaches } from '../content';
import { VoiceButton } from './index';

class FakeAudio extends EventTarget {
  static made: FakeAudio[] = [];
  static refuse = false;
  duration = 5;
  currentTime = 0;
  pause = jest.fn();
  play = jest.fn(() => (FakeAudio.refuse ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve()));
  constructor(public src: string) {
    super();
    FakeAudio.made.push(this);
  }
  say(event: string) {
    act(() => { this.dispatchEvent(new Event(event)); });
  }
}

describe('VoiceButton', () => {
  const RealAudio = window.Audio;
  beforeEach(() => {
    FakeAudio.made = [];
    FakeAudio.refuse = false;
    window.Audio = FakeAudio as unknown as typeof Audio;
  });
  afterEach(() => {
    window.Audio = RealAudio;
  });

  it('downloads nothing until tapped, then plays and stops', () => {
    const onStateChange = jest.fn();
    const { container } = render(<VoiceButton coach="iris" onStateChange={onStateChange} />);
    expect(FakeAudio.made).toHaveLength(0);
    expect(container.querySelector('audio')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Hear Iris' }));
    const [audio] = FakeAudio.made;
    expect(audio.src).toBe(coachVoices.iris.src);
    const button = screen.getByRole('button', { name: 'Stop Iris' });
    expect(button).toHaveAttribute('data-voice-state', 'loading');
    audio.currentTime = 2.5;
    audio.say('playing');
    expect(button).toHaveAttribute('data-voice-state', 'playing');
    expect(button.style.getPropertyValue('--voice-progress')).toBe('0.5000');

    fireEvent.click(button);
    expect(audio.pause).toHaveBeenCalled();
    expect(button).toHaveAttribute('data-voice-state', 'idle');
    expect(button.style.getPropertyValue('--voice-progress')).toBe('0.0000');
    expect(onStateChange.mock.calls.flat()).toEqual(['loading', 'playing', 'idle']);
  });

  it('lets one coach speak at a time', () => {
    render(<><VoiceButton coach="iris" /><VoiceButton coach="reed" /></>);
    fireEvent.click(screen.getByRole('button', { name: 'Hear Iris' }));
    FakeAudio.made[0].say('playing');
    fireEvent.click(screen.getByRole('button', { name: 'Hear Reed' }));
    expect(FakeAudio.made[0].pause).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Hear Iris' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop Reed' })).toBeInTheDocument();
  });

  it('goes back to idle at the end, when playback is refused, and on unmount', async () => {
    const { unmount } = render(<VoiceButton coach="reed" />);
    fireEvent.click(screen.getByRole('button'));
    FakeAudio.made[0].say('ended');
    expect(screen.getByRole('button', { name: 'Hear Reed' })).toBeInTheDocument();

    FakeAudio.refuse = true;
    await act(async () => { fireEvent.click(screen.getByRole('button')); });
    expect(screen.getByRole('button', { name: 'Hear Reed' })).toBeInTheDocument();

    FakeAudio.refuse = false;
    fireEvent.click(screen.getByRole('button'));
    unmount();
    expect(FakeAudio.made[2].pause).toHaveBeenCalled();
  });

  it('gives custom content the state, and keeps its name', () => {
    render(<VoiceButton coach="reed">{(state) => <b>{state}</b>}</VoiceButton>);
    expect(screen.getByRole('button', { name: 'Hear Reed' })).toHaveTextContent('idle');
  });

  it.each(['reed', 'iris'] as const)('%s’s transcript ends with the quote the app and the site print', (id) => {
    expect(coachVoices[id].transcript.endsWith(coaches[id].quote)).toBe(true);
  });
});
