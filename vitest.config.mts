import { defineConfig } from 'vitest/config';

// oxlint-disable-next-line import/no-default-export
export default defineConfig({
    test: {
        include: ['test/**/*.test.mts'],
        exclude: ['test/e2e/**'],
        // Placeholder values so the app can be imported; no unit test connects to them.
        env: {
            DATABASE_URL: 'postgresql://test:test@localhost:1/test',
            KEYCLOAK_URL: 'http://localhost:1/realms/test',
            CLIENT_ID: 'test-client',
        },
    },
});
