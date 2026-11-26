// oxlint-disable no-magic-numbers
import { beforeAll, describe, expect, test } from 'vitest';
import { app } from '../../src/app.mts';
import { deleteCreatedPokemon } from './helpers.mts';
import { z } from 'zod';

const PokemonListSchema = z.array(
    z.object({
        type1: z.string(),
        type2: z.string().nullable(),
        name: z.object({ english: z.string() }),
    }),
);

const getList = async (query: string) => {
    const response = await app.request(`/rest?${query}`);

    return { status: response.status, pokemons: PokemonListSchema.parse(await response.json()) };
};

describe('GET /rest/:id', () => {
    beforeAll(deleteCreatedPokemon);

    test('returns Oshawott with name, moves and ETag', async () => {
        const response = await app.request('/rest/8');

        expect(response.status).toBe(200);
        expect(response.headers.get('ETag')).toBe('"0"');
        await expect(response.json()).resolves.toMatchObject({
            id: 8,
            pokedexNumber: 501,
            type1: 'WATER',
            type2: null,
            name: { english: 'Oshawott', german: 'Ottaro' },
            moves: expect.arrayContaining([
                expect.objectContaining({ name: 'Water Gun', type: 'WATER' }),
            ]),
        });
    });

    test('returns 304 when If-None-Match matches', async () => {
        const response = await app.request('/rest/8', { headers: { 'If-None-Match': '"0"' } });

        expect(response.status).toBe(304);
    });

    test('returns 404 for an unknown ID', async () => {
        const response = await app.request('/rest/999');

        expect(response.status).toBe(404);
        await expect(response.json()).resolves.toMatchObject({
            detail: 'There is no Pokemon with ID 999.',
        });
    });
});

describe('GET /rest', () => {
    beforeAll(deleteCreatedPokemon);

    test('returns all seeded Pokemon ordered by pokedex number', async () => {
        const { status, pokemons } = await getList('');

        expect(status).toBe(200);
        expect(pokemons).toHaveLength(10);
        expect(pokemons[0]?.name.english).toBe('Victini');
        expect(pokemons.at(-1)?.name.english).toBe('Samurott');
    });

    test('filters by type in type1 or type2', async () => {
        const { pokemons } = await getList('type=FIRE');

        expect(pokemons.map(({ name }) => name.english)).toStrictEqual([
            'Victini',
            'Tepig',
            'Pignite',
            'Emboar',
        ]);
    });

    test('filters by part of the English name, ignoring case', async () => {
        const { pokemons } = await getList('name=SNI');

        expect(pokemons.map(({ name }) => name.english)).toStrictEqual(['Snivy']);
    });

    test('combines type and name filters', async () => {
        const { pokemons } = await getList('type=GRASS&name=ser');

        expect(pokemons.map(({ name }) => name.english)).toStrictEqual(['Servine', 'Serperior']);
    });

    test('returns 404 when nothing matches', async () => {
        const response = await app.request('/rest?name=zzz');

        expect(response.status).toBe(404);
    });
});
