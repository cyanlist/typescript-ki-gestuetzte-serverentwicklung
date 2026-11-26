import { NotFoundError } from './errors.mts';
import { type SearchParams } from '../validation/pokemon-validation.mts';
import { db } from '../../config/db.mts';

const withRelations = { name: true, moves: true } as const;

export const findById = async (id: number) => {
    const pokemon = await db.query.pokemonTable.findFirst({
        where: { id },
        with: withRelations,
    });

    if (pokemon === undefined) {
        throw new NotFoundError(`There is no Pokemon with ID ${id}.`);
    }

    return pokemon;
};

export const find = async ({ name, type }: SearchParams) => {
    const pokemons = await db.query.pokemonTable.findMany({
        where: {
            ...(type === undefined ? {} : { OR: [{ type1: type }, { type2: type }] }),
            ...(name === undefined ? {} : { name: { english: { ilike: `%${name}%` } } }),
        },
        with: withRelations,
        orderBy: { pokedexNumber: 'asc' },
    });

    if (pokemons.length === 0) {
        throw new NotFoundError('No Pokemon found.');
    }

    return pokemons;
};
