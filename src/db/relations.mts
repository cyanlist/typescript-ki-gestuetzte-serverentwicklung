import { defineRelations } from 'drizzle-orm';
import { moveTable, nameTable, pokemonTable } from './schema.mts';

export const relations = defineRelations({ moveTable, nameTable, pokemonTable }, (rel) => ({
    pokemonTable: {
        name: rel.one.nameTable(),
        moves: rel.many.moveTable(),
    },
    nameTable: {
        pokemon: rel.one.pokemonTable({
            from: rel.nameTable.pokemonId,
            to: rel.pokemonTable.id,
        }),
    },
    moveTable: {
        pokemon: rel.one.pokemonTable({
            from: rel.moveTable.pokemonId,
            to: rel.pokemonTable.id,
        }),
    },
}));
