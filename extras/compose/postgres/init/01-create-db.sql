CREATE USER pokemon PASSWORD 'p';
CREATE DATABASE pokemon;
GRANT ALL ON DATABASE pokemon TO pokemon;

CREATE USER keycloak PASSWORD 'p';
CREATE DATABASE keycloak;
GRANT ALL ON DATABASE keycloak TO keycloak;

\connect keycloak
CREATE SCHEMA IF NOT EXISTS AUTHORIZATION keycloak;
ALTER ROLE keycloak SET search_path = 'keycloak';
