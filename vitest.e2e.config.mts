import { defineConfig } from 'vitest/config';
import process from 'node:process';

// Defaults match .env.example and the containers in extras/compose; the environment overrides them.
const env = {
    DATABASE_URL: 'postgresql://pokemon:p@localhost/pokemon',
    KEYCLOAK_URL: 'http://localhost:8880/realms/pokemon',
    CLIENT_ID: 'pokemon-client',
    CLIENT_SECRET: '7WIvelRPjMuFH3DASiT2JBLCytX9G4NfZYbo8VUhp1qzwag0',
    E2E_PASSWORD: 'p',
    ...process.env,
};

// oxlint-disable-next-line import/no-default-export
export default defineConfig({
    test: {
        include: ['test/e2e/**/*.test.mts'],
        env,
        // All files share one database.
        fileParallelism: false,
    },
});
