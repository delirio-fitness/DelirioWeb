/** What a visitor needs before downloading. */
export const requirements = {
  device: 'iPhone',
  minimumOs: 'iOS 18',
  /** "iPhone with iOS 18 or later." */
  summary: 'iPhone with iOS 18 or later.',
  language: 'English',
  items: [
    'An iPhone with iOS 18 or later.',
    'An internet connection: your coach runs online.',
    'Microphone access for voice coaching.',
    'The camera only if you want form checks.',
  ],
  /** Said plainly so nobody has to guess. */
  notes: ['The app is in English.', 'There is no Android version.'],
} as const;
