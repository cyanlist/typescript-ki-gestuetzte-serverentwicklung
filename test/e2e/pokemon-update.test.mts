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

const pecharunt = {
    ...pikachu,
    pokedexNumber: 1025,
    type1: 'POISON',
    name: {
        english: 'Pecharunt',
        german: 'Infamomo',
        french: 'Pêchaminus',
        japanese: 'モモワロウ',
    },
} as const;

describe('PUT /rest/:id', () => {
    let token: string;
    let path: string;

    beforeAll(async () => {
        await deleteCreatedPokemon();
        token = await fetchToken('admin');
        await createPokemon(pikachu, token);
        path = locationPath(await createPokemon(pecharunt, token));
    });

    const update = async (headers: Readonly<Record<string, string>>, pokedexNumber = 1025) =>
        await sendJson(path, token, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ pokedexNumber, type1: 'POISON', type2: 'GHOST' }),
        });

    test('updates with the current version and returns the next ETag', async () => {
        const response = await update({ 'If-Match': '"0"' });

        expect(response.status).toBe(204);
        expect(response.headers.get('ETag')).toBe('"1"');
        await expect((await app.request(path)).json()).resolves.toMatchObject({
            version: 1,
            type1: 'POISON',
            type2: 'GHOST',
        });
    });

    // '"0"' is outdated after the first update (lost update); '1' lacks the quotes
    test.each(['"0"', '1'])('rejects If-Match %s', async (ifMatch) => {
        const response = await update({ 'If-Match': ifMatch });

        expect(response.status).toBe(412);
    });

    test('requires If-Match', async () => {
        const response = await update({});

        expect(response.status).toBe(428);
    });

    test('rejects a pokedex number taken by another Pokemon', async () => {
        const response = await update({ 'If-Match': '"1"' }, pikachu.pokedexNumber);

        expect(response.status).toBe(422);
    });

    test('returns 404 for an unknown ID', async () => {
        const response = await sendJson('/rest/999', token, {
            method: 'PUT',
            headers: { 'If-Match': '"0"' },
            body: JSON.stringify({ pokedexNumber: 1, type1: 'GRASS' }),
        });

        expect(response.status).toBe(404);
    });
});
