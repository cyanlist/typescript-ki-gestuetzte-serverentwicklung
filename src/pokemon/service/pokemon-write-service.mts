import {
    NotFoundError,
    PokedexNumberExistsError,
    VersionInvalidError,
    VersionOutdatedError,
} from './errors.mts';
import { type PokemonCreate, type PokemonUpdate } from '../validation/pokemon-validation.mts';
import { and, eq, sql } from 'drizzle-orm';
import { moveTable, nameTable, pokemonTable } from '../../db/schema.mts';
import { db } from '../../config/db.mts';

const VERSION_PATTERN = /^"(?<version>\d{1,9})"$/u;

const checkUniquePokedexNumber = async (pokedexNumber: number, ownId?: number) => {
    const existing = await db.query.pokemonTable.findFirst({
        where: { pokedexNumber },
        columns: { id: true },
    });

    if (existing !== undefined && existing.id !== ownId) {
        throw new PokedexNumberExistsError(pokedexNumber);
    }
};

export const create = async ({ name, moves, ...pokemon }: PokemonCreate) => {
    await checkUniquePokedexNumber(pokemon.pokedexNumber);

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

const parseVersion = (ifMatch: string) => {
    const version = VERSION_PATTERN.exec(ifMatch)?.groups?.['version'];

    if (version === undefined) {
        throw new VersionInvalidError(ifMatch);
    }

    return Number(version);
};

export const update = async (id: number, pokemon: PokemonUpdate, ifMatch: string) => {
    const version = parseVersion(ifMatch);
    const exists = await db.query.pokemonTable.findFirst({ where: { id }, columns: { id: true } });

    if (exists === undefined) {
        throw new NotFoundError(`There is no Pokemon with ID ${id}.`);
    }

    await checkUniquePokedexNumber(pokemon.pokedexNumber, id);

    // Version check and increment in one statement: no lost update between read and write
    const [updated] = await db
        .update(pokemonTable)
        .set({
            ...pokemon,
            type2: pokemon.type2 ?? null,
            version: sql`${pokemonTable.version} + 1`,
            updated: sql`now()`,
        })
        .where(and(eq(pokemonTable.id, id), eq(pokemonTable.version, version)))
        .returning({ version: pokemonTable.version });

    if (updated === undefined) {
        throw new VersionOutdatedError(version);
    }

    return updated.version;
};
