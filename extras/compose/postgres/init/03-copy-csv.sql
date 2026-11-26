-- runs as superuser: COPY FROM a server-side file requires it
\connect pokemon
SET search_path TO pokemon;

COPY pokemon FROM '/docker-entrypoint-initdb.d/csv/pokemon.csv' (FORMAT csv, DELIMITER ';', HEADER true);
COPY name    FROM '/docker-entrypoint-initdb.d/csv/name.csv'    (FORMAT csv, DELIMITER ';', HEADER true);
COPY move    FROM '/docker-entrypoint-initdb.d/csv/move.csv'    (FORMAT csv, DELIMITER ';', HEADER true);
