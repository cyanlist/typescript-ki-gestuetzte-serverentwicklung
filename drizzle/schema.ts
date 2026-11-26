import { pgSchema, pgTable, integer, text, pgEnum, timestamp, index, foreignKey, primaryKey, unique, check } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const pokemon = pgSchema("pokemon");
export const pokemonTypeInPokemon = pokemon.enum("pokemon_type", ["NORMAL", "FIRE", "WATER", "GRASS", "ELECTRIC", "ICE", "FIGHTING", "POISON", "GROUND", "FLYING", "PSYCHIC", "BUG", "ROCK", "GHOST", "DRAGON", "DARK", "STEEL", "FAIRY"])


export const moveInPokemon = pokemon.table("move", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1000 }),
	name: text().notNull(),
	type: pokemonTypeInPokemon().notNull(),
	level: integer().notNull(),
	pokemonId: integer("pokemon_id").notNull(),
}, (table) => [
	foreignKey({
		columns: [table.pokemonId],
		foreignColumns: [pokemonInPokemon.id],
		name: "move_pokemon_id_fkey"
	}).onDelete("cascade"),
	index("move_pokemon_id_idx").using("btree", table.pokemonId.asc().nullsLast()),
check("move_level_check", sql`((level >= 1) AND (level <= 100))`),]);

export const nameInPokemon = pokemon.table("name", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1000 }),
	english: text().notNull(),
	german: text().notNull(),
	french: text().notNull(),
	japanese: text().notNull(),
	pokemonId: integer("pokemon_id").notNull(),
}, (table) => [
	foreignKey({
		columns: [table.pokemonId],
		foreignColumns: [pokemonInPokemon.id],
		name: "name_pokemon_id_fkey"
	}).onDelete("cascade"),
	unique("name_pokemon_id_key").on(table.pokemonId),]);

export const pokemonInPokemon = pokemon.table("pokemon", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1000 }),
	version: integer().default(0).notNull(),
	pokedexNumber: integer("pokedex_number").notNull(),
	type1: pokemonTypeInPokemon().notNull(),
	type2: pokemonTypeInPokemon(),
	created: timestamp().default(sql`now()`).notNull(),
	updated: timestamp().default(sql`now()`).notNull(),
}, (table) => [
	unique("pokemon_pokedex_number_key").on(table.pokedexNumber),check("pokemon_check", sql`((type2 IS NULL) OR (type2 <> type1))`),check("pokemon_pokedex_number_check", sql`((pokedex_number >= 494) AND (pokedex_number <= 649))`),]);
