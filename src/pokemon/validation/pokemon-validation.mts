import { pokemonType } from '../../db/schema.mts';
import { z } from 'zod';

export const PokemonTypeSchema = z.enum(pokemonType.enumValues);

export const SearchParamsSchema = z.strictObject({
    name: z.string().min(1).optional(),
    type: PokemonTypeSchema.optional(),
});

export type SearchParams = z.infer<typeof SearchParamsSchema>;
