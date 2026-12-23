module.exports = {
  clearMocks: true,
  collectCoverageFrom: [
    'src/components/**/*.{ts,tsx}',
    'src/landing/**/*.{ts,tsx}',
    'src/variants/**/*.{ts,tsx}',
    'src/hooks/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
  ],
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // `./runtime` is config/product's own import of it; every other importer
    // reaches it as `.../config/runtime`.
    '^(?:.*\\/config|\\.)\\/runtime$': '<rootDir>/src/test/runtimeMock.cjs',
    '\\.(css|less|scss|sass)$': '<rootDir>/src/test/styleMock.cjs',
    '\\.(png|jpe?g|gif|webp|avif|svg|mp4|m4v|webm|mp3|woff2?)$': '<rootDir>/src/test/fileMock.cjs',
  },
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  testEnvironment: 'jsdom',
  testPathIgnorePatterns: ['/node_modules/', '/build/'],
  transformIgnorePatterns: ['/node_modules/(?!(msw|@mswjs|@open-draft|rettime|until-async)/)'],
  transform: {
    '^.+\\.(t|j)sx?$|^.+\\.mjs$': [
      '@swc/jest',
      {
        jsc: {
          parser: { syntax: 'typescript', tsx: true },
          transform: { react: { runtime: 'automatic' } },
          target: 'es2022',
        },
        module: { type: 'commonjs' },
      },
    ],
  },
};
