const base = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: { '^.+\\.tsx?$': 'ts-jest' },
  moduleFileExtensions: ['ts', 'js', 'json', 'node'],
};

module.exports = {
  projects: [
    // Pure logic: no database, no server — runs anywhere.
    { ...base, displayName: 'unit', roots: ['<rootDir>/tests/unit'] },
    // API tests: need MongoDB (MONGODB_URI) — they register a throwaway user in tests/setup.ts.
    {
      ...base,
      displayName: 'integration',
      testTimeout: 30000,
      roots: ['<rootDir>/tests'],
      testPathIgnorePatterns: ['/node_modules/', '<rootDir>/tests/unit/'],
      setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
    },
  ],
};
