-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE SCHEMA "pokemon";
--> statement-breakpoint
CREATE TYPE "pokemon"."pokemon_type" AS ENUM('NORMAL', 'FIRE', 'WATER', 'GRASS', 'ELECTRIC', 'ICE', 'FIGHTING', 'POISON', 'GROUND', 'FLYING', 'PSYCHIC', 'BUG', 'ROCK', 'GHOST', 'DRAGON', 'DARK', 'STEEL', 'FAIRY');--> statement-breakpoint
CREATE TABLE "pokemon"."move" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "pokemon"."move_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1000 CACHE 1),
	"name" text NOT NULL,
	"type" "pokemon"."pokemon_type" NOT NULL,
	"level" integer NOT NULL,
	"pokemon_id" integer NOT NULL,
	CONSTRAINT "move_level_check" CHECK (((level >= 1) AND (level <= 100)))
);
--> statement-breakpoint
CREATE TABLE "pokemon"."name" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "pokemon"."name_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1000 CACHE 1),
	"english" text NOT NULL,
	"german" text NOT NULL,
	"french" text NOT NULL,
	"japanese" text NOT NULL,
	"pokemon_id" integer NOT NULL CONSTRAINT "name_pokemon_id_key" UNIQUE
);
--> statement-breakpoint
CREATE TABLE "pokemon"."pokemon" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "pokemon"."pokemon_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1000 CACHE 1),
	"version" integer DEFAULT 0 NOT NULL,
	"pokedex_number" integer NOT NULL CONSTRAINT "pokemon_pokedex_number_key" UNIQUE,
	"type1" "pokemon"."pokemon_type" NOT NULL,
	"type2" "pokemon"."pokemon_type",
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pokemon_check" CHECK (((type2 IS NULL) OR (type2 <> type1))),
	CONSTRAINT "pokemon_pokedex_number_check" CHECK (((pokedex_number >= 494) AND (pokedex_number <= 649)))
);
--> statement-breakpoint
CREATE INDEX "move_pokemon_id_idx" ON "pokemon"."move" ("pokemon_id");--> statement-breakpoint
ALTER TABLE "pokemon"."name" ADD CONSTRAINT "name_pokemon_id_fkey" FOREIGN KEY ("pokemon_id") REFERENCES "pokemon"."pokemon"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pokemon"."move" ADD CONSTRAINT "move_pokemon_id_fkey" FOREIGN KEY ("pokemon_id") REFERENCES "pokemon"."pokemon"("id") ON DELETE CASCADE;
*/