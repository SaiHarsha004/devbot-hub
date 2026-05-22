/** @type {import('jest').Config} */
const config = {
    testEnvironment: 'jest-environment-jsdom',
    transform: {
        '^.+\\.(ts|tsx)$': ['ts-jest', {
            tsconfig: { jsx: 'react-jsx' },
        }],
    },
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '\\.(css|less|scss|sass)$': '<rootDir>/src/__mocks__/fileMock.js',
        '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/src/__mocks__/fileMock.js',
    },
    setupFilesAfterFramework: ['<rootDir>/src/jest.setup.ts'],
    testMatch: [
        '**/src/**/*.test.ts',
        '**/src/**/*.test.tsx',
        '**/src/**/__tests__/**/*.test.tsx',
    ],
    collectCoverageFrom: [
        'src/**/*.{ts,tsx}',
        '!src/**/*.test.{ts,tsx}',
        '!src/**/__tests__/**',
        '!src/jest.setup.ts',
    ],
    testTimeout: 15000,
    clearMocks: true,
    restoreMocks: true,
};

module.exports = config;
