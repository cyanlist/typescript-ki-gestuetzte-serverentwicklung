import process from 'node:process';
import { z } from 'zod';

const MAX_PORT = 65_535;
const DEFAULT_PORT = 3000;

const ConfigSchema = z.object({
    port: z.coerce.number().int().min(1).max(MAX_PORT).default(DEFAULT_PORT),
    databaseUrl: z.url(),
    keycloakUrl: z.url(),
    clientId: z.string().min(1),
});

export type Config = z.infer<typeof ConfigSchema>;

export const config: Readonly<Config> = ConfigSchema.parse({
    port: process.env['PORT'],
    databaseUrl: process.env['DATABASE_URL'],
    keycloakUrl: process.env['KEYCLOAK_URL'],
    clientId: process.env['CLIENT_ID'],
});
