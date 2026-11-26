import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
	moveInPokemon: {
		pokemonInPokemon: r.one.pokemonInPokemon({
			from: r.moveInPokemon.pokemonId,
			to: r.pokemonInPokemon.id
		}),
	},
	pokemonInPokemon: {
		moveInPokemon: r.many.moveInPokemon(),
		nameInPokemon: r.one.nameInPokemon(),
	},
	nameInPokemon: {
		pokemonInPokemon: r.one.pokemonInPokemon({
			from: r.nameInPokemon.pokemonId,
			to: r.pokemonInPokemon.id
		}),
	},
}))