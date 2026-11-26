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

const PokemonSchema = z.strictObject({
    pokedexNumber: z.int().min(494).max(649),
    type1: PokemonTypeSchema,
    type2: PokemonTypeSchema.optional(),
});

const typesDiffer = ({ type1, type2 }: Readonly<z.infer<typeof PokemonSchema>>) => type1 !== type2;
const typesDifferError = { message: 'type2 must differ from type1', path: ['type2'] };

export const PokemonCreateSchema = PokemonSchema.extend({
    name: NameSchema,
    moves: z.array(MoveSchema).default([]),
}).refine(typesDiffer, typesDifferError);

export const PokemonUpdateSchema = PokemonSchema.refine(typesDiffer, typesDifferError);

export type SearchParams = z.infer<typeof SearchParamsSchema>;

export type PokemonCreate = z.infer<typeof PokemonCreateSchema>;

export type PokemonUpdate = z.infer<typeof PokemonUpdateSchema>;
