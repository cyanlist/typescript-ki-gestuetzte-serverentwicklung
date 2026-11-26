import { type PokemonCreateSchema } from '../../src/pokemon/validation/pokemon-validation.mts';
import { app } from '../../src/app.mts';
import { db } from '../../src/config/db.mts';
import { gte } from 'drizzle-orm';
import { pokemonTable } from '../../src/db/schema.mts';
import process from 'node:process';
import { z } from 'zod';

export type PokemonInput = z.input<typeof PokemonCreateSchema>;

// Seed rows use IDs below 1000; everything the tests create starts at 1000.
const FIRST_CREATED_ID = 1000;

const TokenResponseSchema = z.object({ access_token: z.string() });

export const pikachu = {
    pokedexNumber: 25,
    type1: 'ELECTRIC',
    name: { english: 'Pikachu', german: 'Pikachu', french: 'Pikachu', japanese: 'ピカチュウ' },
    moves: [{ name: 'Thunder Shock', type: 'ELECTRIC', level: 1 }],
} satisfies PokemonInput;

const requireEnv = (key: string) => {
    const value = process.env[key];

    if (value === undefined) {
        throw new Error(`Environment variable ${key} is missing.`);
    }

    return value;
};

export const deleteCreatedPokemon = async () => {
    await db.delete(pokemonTable).where(gte(pokemonTable.id, FIRST_CREATED_ID));
};

export const fetchToken = async (username: 'admin' | 'user') => {
    const response = await fetch(`${requireEnv('KEYCLOAK_URL')}/protocol/openid-connect/token`, {
        method: 'POST',
        body: new URLSearchParams({
            grant_type: 'password',
            client_id: requireEnv('CLIENT_ID'),
            client_secret: requireEnv('CLIENT_SECRET'),
            username,
            password: requireEnv('E2E_PASSWORD'),
        }),
    });

    if (!response.ok) {
        throw new Error(`Token request for ${username} failed with ${response.status}.`);
    }

    const { access_token: token } = TokenResponseSchema.parse(await response.json());

    return token;
};

export const sendJson = async (path: string, token: string, init: Readonly<RequestInit>) =>
    await app.request(path, {
        ...init,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...init.headers,
        },
    });

export const createPokemon = async (pokemon: PokemonInput, token: string) =>
    await sendJson('/rest', token, { method: 'POST', body: JSON.stringify(pokemon) });

export const locationPath = (response: Response) =>
    new URL(response.headers.get('Location') ?? '').pathname;
