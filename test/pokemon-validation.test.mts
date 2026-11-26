// oxlint-disable no-magic-numbers
import {
    PokemonCreateSchema,
    PokemonUpdateSchema,
    SearchParamsSchema,
} from '../src/pokemon/validation/pokemon-validation.mts';
import { describe, expect, test } from 'vitest';

// first value that no longer fits the integer column
const INT32_OVERFLOW = 2_147_483_648;

const name = { english: 'Victini', german: 'Victini', french: 'Victini', japanese: 'ビクティニ' };

describe('SearchParamsSchema', () => {
    test('accepts empty params', () => {
        expect(SearchParamsSchema.parse({})).toStrictEqual({});
    });

    test('accepts a known type and a name', () => {
        expect(SearchParamsSchema.parse({ type: 'FIRE', name: 'sni' })).toStrictEqual({
            type: 'FIRE',
            name: 'sni',
        });
    });

    test('rejects an unknown type', () => {
        expect(SearchParamsSchema.safeParse({ type: 'XYZ' }).success).toBe(false);
    });

    test('rejects an empty name', () => {
        expect(SearchParamsSchema.safeParse({ name: '' }).success).toBe(false);
    });

    test('rejects unknown params', () => {
        expect(SearchParamsSchema.safeParse({ color: 'red' }).success).toBe(false);
    });
});

describe('PokemonCreateSchema', () => {
    test('defaults moves to an empty list', () => {
        const pokemon = PokemonCreateSchema.parse({ pokedexNumber: 494, type1: 'PSYCHIC', name });

        expect(pokemon.moves).toStrictEqual([]);
    });

    test.each([1, 25, 1025])('accepts pokedex number %i from any generation', (pokedexNumber) => {
        const result = PokemonCreateSchema.safeParse({ pokedexNumber, type1: 'FIRE', name });

        expect(result.success).toBe(true);
    });

    test.each([0, -1, 1.5, INT32_OVERFLOW])('rejects pokedex number %d', (pokedexNumber) => {
        const result = PokemonCreateSchema.safeParse({ pokedexNumber, type1: 'FIRE', name });

        expect(result.success).toBe(false);
    });

    test('rejects identical types', () => {
        const result = PokemonCreateSchema.safeParse({
            pokedexNumber: 494,
            type1: 'FIRE',
            type2: 'FIRE',
            name,
        });

        expect(result.error?.issues[0]?.path).toStrictEqual(['type2']);
    });

    test('rejects a move level above 100', () => {
        const result = PokemonCreateSchema.safeParse({
            pokedexNumber: 494,
            type1: 'FIRE',
            name,
            moves: [{ name: 'Searing Shot', type: 'FIRE', level: 101 }],
        });

        expect(result.success).toBe(false);
    });
});

describe('PokemonUpdateSchema', () => {
    test('accepts two different types', () => {
        const result = PokemonUpdateSchema.safeParse({
            pokedexNumber: 494,
            type1: 'PSYCHIC',
            type2: 'FIRE',
        });

        expect(result.success).toBe(true);
    });

    test('rejects fields that only exist on create', () => {
        const result = PokemonUpdateSchema.safeParse({ pokedexNumber: 494, type1: 'FIRE', name });

        expect(result.success).toBe(false);
    });
});
