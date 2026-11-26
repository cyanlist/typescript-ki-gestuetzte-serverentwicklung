// oxlint-disable no-magic-numbers
import { beforeAll, describe, expect, test } from 'vitest';
import {
    createPokemon,
    deleteCreatedPokemon,
    fetchToken,
    locationPath,
    pikachu,
    sendJson,
} from './helpers.mts';
import { app } from '../../src/app.mts';

describe('POST /rest', () => {
    let adminToken: string;
    let userToken: string;

    beforeAll(async () => {
        await deleteCreatedPokemon();
        [adminToken, userToken] = await Promise.all([fetchToken('admin'), fetchToken('user')]);
    });

    test('creates a Pokemon from another generation and links it', async () => {
        const response = await createPokemon(pikachu, adminToken);

        expect(response.status).toBe(201);

        const created = await app.request(locationPath(response));

        expect(created.headers.get('ETag')).toBe('"0"');
        await expect(created.json()).resolves.toMatchObject({
            ...pikachu,
            type2: null,
            moves: [expect.objectContaining(pikachu.moves[0])],
        });
    });

    test('rejects a duplicate pokedex number', async () => {
        const response = await createPokemon(pikachu, adminToken);

        expect(response.status).toBe(422);
        await expect(response.json()).resolves.toMatchObject({
            detail: 'Pokedex number 25 already exists.',
        });
    });

    test('rejects invalid data', async () => {
        const response = await createPokemon({ ...pikachu, pokedexNumber: 0 }, adminToken);

        expect(response.status).toBe(422);
    });

    test('rejects a body that is not JSON', async () => {
        const response = await sendJson('/rest', adminToken, { method: 'POST', body: '{' });

        expect(response.status).toBe(400);
    });

    test('forbids the user role', async () => {
        const response = await createPokemon({ ...pikachu, pokedexNumber: 26 }, userToken);

        expect(response.status).toBe(403);
    });

    test('rejects a forged token', async () => {
        const response = await createPokemon({ ...pikachu, pokedexNumber: 26 }, `${adminToken}x`);

        expect(response.status).toBe(401);
    });
});
