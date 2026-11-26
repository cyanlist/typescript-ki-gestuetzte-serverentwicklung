\connect pokemon

CREATE SCHEMA IF NOT EXISTS AUTHORIZATION pokemon;
ALTER ROLE pokemon SET search_path = 'pokemon';

-- objects must be owned by "pokemon", not by the superuser running this script
SET ROLE pokemon;
SET search_path TO pokemon;

CREATE TYPE pokemon_type AS ENUM (
    'NORMAL', 'FIRE', 'WATER', 'GRASS', 'ELECTRIC', 'ICE', 'FIGHTING', 'POISON', 'GROUND',
    'FLYING', 'PSYCHIC', 'BUG', 'ROCK', 'GHOST', 'DRAGON', 'DARK', 'STEEL', 'FAIRY'
);

CREATE TABLE IF NOT EXISTS pokemon (
    id              integer GENERATED ALWAYS AS IDENTITY(START WITH 1000) PRIMARY KEY,
    version         integer NOT NULL DEFAULT 0,
    -- national dex numbers of generation 5
    pokedex_number  integer NOT NULL UNIQUE CHECK (pokedex_number BETWEEN 494 AND 649),
    type1           pokemon_type NOT NULL,
    type2           pokemon_type,
    created         timestamp NOT NULL DEFAULT NOW(),
    updated         timestamp NOT NULL DEFAULT NOW(),
    CHECK (type2 IS NULL OR type2 <> type1)
);

CREATE TABLE IF NOT EXISTS name (
    id          integer GENERATED ALWAYS AS IDENTITY(START WITH 1000) PRIMARY KEY,
    english     text NOT NULL,
    german      text NOT NULL,
    french      text NOT NULL,
    japanese    text NOT NULL,
    pokemon_id  integer NOT NULL UNIQUE REFERENCES pokemon ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS move (
    id          integer GENERATED ALWAYS AS IDENTITY(START WITH 1000) PRIMARY KEY,
    name        text NOT NULL,
    type        pokemon_type NOT NULL,
    level       integer NOT NULL CHECK (level BETWEEN 1 AND 100),
    pokemon_id  integer NOT NULL REFERENCES pokemon ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS move_pokemon_id_idx ON move(pokemon_id);

RESET ROLE;
