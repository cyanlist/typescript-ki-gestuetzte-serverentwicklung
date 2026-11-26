import { moveTable, nameTable, pokemonTable } from './schema.mts';
import { defineRelations } from 'drizzle-orm';

export const relations = defineRelations({ moveTable, nameTable, pokemonTable }, (rel) => {
    return {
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
    };
});
