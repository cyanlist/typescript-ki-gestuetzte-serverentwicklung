import { moveTable, nameTable, pokemonTable } from '../../db/schema.mts';
import { PokedexNumberExistsError } from './errors.mts';
import { type PokemonCreate } from '../validation/pokemon-validation.mts';
import { db } from '../../config/db.mts';

export const create = async ({ name, moves, ...pokemon }: PokemonCreate) => {
    const existing = await db.query.pokemonTable.findFirst({
        where: { pokedexNumber: pokemon.pokedexNumber },
        columns: { id: true },
    });
    if (existing !== undefined) {
        throw new PokedexNumberExistsError(pokemon.pokedexNumber);
    }

    return await db.transaction(async (tx) => {
        const [inserted] = await tx
            .insert(pokemonTable)
            .values(pokemon)
            .returning({ id: pokemonTable.id });
        if (inserted === undefined) {
            throw new Error('Pokemon was not inserted.');
        }
        const { id: pokemonId } = inserted;

        await tx.insert(nameTable).values({ ...name, pokemonId });
        if (moves.length > 0) {
            const moveRows = moves.map((move) => {
                return { ...move, pokemonId };
            });
            await tx.insert(moveTable).values(moveRows);
        }
        return pokemonId;
    });
};
