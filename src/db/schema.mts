import {
    check,
    foreignKey,
    index,
    integer,
    pgSchema,
    text,
    timestamp,
    unique,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const pokemonSchema = pgSchema('pokemon');

export const pokemonType = pokemonSchema.enum('pokemon_type', [
    'NORMAL',
    'FIRE',
    'WATER',
    'GRASS',
    'ELECTRIC',
    'ICE',
    'FIGHTING',
    'POISON',
    'GROUND',
    'FLYING',
    'PSYCHIC',
    'BUG',
    'ROCK',
    'GHOST',
    'DRAGON',
    'DARK',
    'STEEL',
    'FAIRY',
]);

export const pokemonTable = pokemonSchema.table(
    'pokemon',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1000 }),
        version: integer().default(0).notNull(),
        pokedexNumber: integer('pokedex_number').notNull(),
        type1: pokemonType().notNull(),
        type2: pokemonType(),
        created: timestamp().defaultNow().notNull(),
        updated: timestamp().defaultNow().notNull(),
    },
    (table) => [
        unique('pokemon_pokedex_number_key').on(table.pokedexNumber),
        check('pokemon_check', sql`((type2 IS NULL) OR (type2 <> type1))`),
        check(
            'pokemon_pokedex_number_check',
            sql`((pokedex_number >= 494) AND (pokedex_number <= 649))`,
        ),
    ],
);

export const nameTable = pokemonSchema.table(
    'name',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1000 }),
        english: text().notNull(),
        german: text().notNull(),
        french: text().notNull(),
        japanese: text().notNull(),
        pokemonId: integer('pokemon_id').notNull(),
    },
    (table) => [
        foreignKey({
            columns: [table.pokemonId],
            foreignColumns: [pokemonTable.id],
            name: 'name_pokemon_id_fkey',
        }).onDelete('cascade'),
        unique('name_pokemon_id_key').on(table.pokemonId),
    ],
);

export const moveTable = pokemonSchema.table(
    'move',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1000 }),
        name: text().notNull(),
        type: pokemonType().notNull(),
        level: integer().notNull(),
        pokemonId: integer('pokemon_id').notNull(),
    },
    (table) => [
        foreignKey({
            columns: [table.pokemonId],
            foreignColumns: [pokemonTable.id],
            name: 'move_pokemon_id_fkey',
        }).onDelete('cascade'),
        index('move_pokemon_id_idx').using('btree', table.pokemonId.asc().nullsLast()),
        check('move_level_check', sql`((level >= 1) AND (level <= 100))`),
    ],
);
