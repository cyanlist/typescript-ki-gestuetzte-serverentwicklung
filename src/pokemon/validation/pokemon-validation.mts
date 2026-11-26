// oxlint-disable no-magic-numbers
import { pokemonType } from '../../db/schema.mts';
import { z } from 'zod';

export const PokemonTypeSchema = z.enum(pokemonType.enumValues);

export const SearchParamsSchema = z.strictObject({
    name: z.string().min(1).optional(),
    type: PokemonTypeSchema.optional(),
});

const NameSchema = z.strictObject({
    english: z.string().min(1).max(40),
    german: z.string().min(1).max(40),
    french: z.string().min(1).max(40),
    japanese: z.string().min(1).max(40),
});

const MoveSchema = z.strictObject({
    name: z.string().min(1).max(40),
    type: PokemonTypeSchema,
    level: z.int().min(1).max(100),
});

export const PokemonCreateSchema = z
    .strictObject({
        pokedexNumber: z.int().min(494).max(649),
        type1: PokemonTypeSchema,
        type2: PokemonTypeSchema.optional(),
        name: NameSchema,
        moves: z.array(MoveSchema).default([]),
    })
    .refine(({ type1, type2 }) => type1 !== type2, {
        message: 'type2 must differ from type1',
        path: ['type2'],
    });

export type SearchParams = z.infer<typeof SearchParamsSchema>;
export type PokemonCreate = z.infer<typeof PokemonCreateSchema>;
