# Ablaufplan für den Live-Termin

Geprobt auf dem Branch `practice`. Im Termin auf `main` starten und jeden Schritt per Prompt neu bauen.
Nach jedem Schritt: `pnpm fmt`, `pnpm lint`, `pnpm tsc`, testen, committen.

Vorher prüfen:

```powershell
git switch main
cd extras\compose\keycloak; docker compose up -d; cd ..\..\..
node -v   # v26.13.1
pnpm -v   # 12.21.0
```

Allgemeine Vorgaben, die in jeden Prompt gehören (oder einmal am Anfang):

> Verwende TypeScript-ESM-Module mit Endung `.mts`, Named Exports, `const`, Template Strings,
> Shorthand Properties und Destructuring. Alle Bezeichner, Daten und Fehlermeldungen auf Englisch.
> Kommentare nur wenn nötig und auf Englisch.

---

## Schritt 1: oxlint und oxfmt

**Prompt:**

> Richte oxlint 1.92.0 und oxfmt 0.77.0 als devDependencies mit pnpm ein. Übernimm die Konfiguration
> aus `oxlint.config.mts` und `oxfmt.config.mts` des Vorlesungsprojekts (hono.zip), ignoriere
> `drizzle/**` und `drizzle.config.ts`. Ergänze die Skripte `lint`, `lint:fix`, `fmt`, `fmt:check`.
> Behebe anschließend alle Lint-Fehler in `src/db`.

**Stolpersteine:**

- `typeAware: true` braucht das Package `tsrs@0.23.0-ts7.1.0-beta` (sonst: "Failed to find type-aware linter executable").
- Die Konfiguration selbst hat > 300 Zeilen: `/* oxlint-disable max-lines */` an den Anfang.
- `sort-imports`: Imports mit mehreren Namen zuerst, dann alphabetisch nach dem ersten Namen (Großbuchstaben vor Kleinbuchstaben).
- `arrow-body-style`: Objekt-Literale als Rückgabe brauchen `{ return { ... }; }`.

**Commit:** `build: add oxlint and oxfmt with configuration`

---

## Schritt 2: Hono-Server mit HTTP/2 und TLS

**Prompt (Zertifikat):**

> Installiere selfsigned@5.5.0 als devDependency. Erstelle `scripts/generate-cert.mts`, das mit
> `generate` aus selfsigned einen RSA-Schlüssel (4096 Bit, SHA-256, 2 Jahre gültig, CN `localhost`,
> subjectAltName `localhost`, `127.0.0.1`, `::1`) erzeugt und als `src/config/tls/key.pem` und
> `src/config/tls/certificate.crt` speichert. Existieren beide schon, nichts tun, außer mit
> `--force`. Skript `cert` in package.json, `src/config/tls/` in `.gitignore`, `scripts/**/*` in
> die `include` von `tsconfig.json`.

Danach `pnpm cert` ausführen. Nach einem frischen Klon ist das immer der erste Schritt.

**Prompt (Server):**

> Installiere hono@5.0.0-rc.0, @hono/node-server@2.1.6, zod@4.6.7 und jose@6.2.15. Erstelle
> `src/config/config.mts`, das PORT (Default 3000), DATABASE_URL, KEYCLOAK_URL und CLIENT_ID aus
> `process.env` liest und mit Zod validiert. Erstelle `src/app.mts` mit einer Hono-App, Middleware
> `secureHeaders` und `compress` und einer Route `GET /health`. Erstelle `src/index.mts`, das die App
> mit `serve` von @hono/node-server und `createSecureServer` aus `node:http2` startet (TLS 1.3,
> Zertifikat aus `src/config/tls`, `allowHTTP1: true`). Skripte `start` und `dev` mit
> `node --env-file=.env`.

**Testen:** `pnpm dev`, dann im Browser `https://localhost:3000/health` (Zertifikatswarnung akzeptieren).
Windows-curl kann kein HTTP/2. Bruno nutzt HTTP/1.1, was dank `allowHTTP1` geht.

**Commit:** `feat: add hono server with http/2 and tls`

---

## Schritt 3: GET mit Pfad- und Query-Parametern, If-None-Match

**Prompt:**

> Erstelle `src/config/db.mts` mit einem Drizzle-Client (`drizzle(databaseUrl, { relations })`).
> Erstelle unter `src/pokemon` die Schichten `router`, `service` und `validation`.
> Service: `findById(id)` und `find({ name, type })` mit der Relational Query API von Drizzle,
> jeweils mit `name` und `moves`. `name` sucht per `ilike` im englischen Namen, `type` in `type1`
> oder `type2`. Wirf `NotFoundError`, wenn nichts gefunden wird.
> Router unter `/rest`: `GET /:id` mit ETag aus der Version und 304 bei passendem `If-None-Match`,
> `GET /` mit Query-Parametern, die mit Zod (`strictObject`) validiert werden.

**Testen:** `/rest/8`, `/rest?type=FIRE`, `/rest?name=sni`, `/rest/999` → 404, `/rest?type=XYZ` → Fehler.

**Stolpersteine:**

- Filter über eine Relation: `where: { name: { english: { ilike: '%sni%' } } }`.
- `app.onError` braucht `// oxlint-disable-next-line promise/prefer-await-to-callbacks`.

**Commit:** `feat(pokemon): add get requests with path and query parameters`

---

## Schritt 4: Problem Details und POST mit Zod

**Prompt:**

> Erstelle `src/problem-details.mts` für Fehler gemäß RFC 9457 (`type`, `title`, `status`,
> `detail`, `instance`, Content-Type `application/problem+json`). Verwende es in `app.onError` und
> `app.notFound` für 400 (ungültiges JSON), 404, 422 (Zod-Fehler mit `errors`, doppelte
> Pokedex-Nummer) und 500.
> Ergänze `POST /rest`: Request-Body mit Zod validieren (pokedexNumber 494-649, type1, optional
> type2 ungleich type1, name mit english/german/french/japanese, moves mit name/type/level 1-100).
> Pokemon, Name und Moves in einer Transaktion einfügen. Antwort 201 mit `Location`-Header.

**Test-Body:**

```json
{"pokedexNumber":570,"type1":"DARK","name":{"english":"Zorua","german":"Zorua","french":"Zorua","japanese":"ゾロア"},"moves":[{"name":"Scratch","type":"NORMAL","level":1}]}
```

**Stolpersteine:**

- `max-params` erlaubt 3 Parameter: zusätzliche Felder als ein Objekt übergeben.

**Commit:** `feat(pokemon): add post request with zod validation and problem details`

---

## Schritt 5: PUT mit If-Match gegen Lost Updates

**Prompt:**

> Ergänze `PUT /rest/:id` für pokedexNumber, type1 und type2. Ohne `If-Match` → 428.
> `If-Match` muss das Format `"<zahl>"` haben, sonst 412. Prüfe zuerst, ob das Pokemon existiert
> (404), dann die Eindeutigkeit der Pokedex-Nummer (422). Aktualisiere mit einem einzigen
> UPDATE-Statement `WHERE id = ? AND version = ?`, erhöhe dabei `version` um 1 und setze `updated`
> auf `now()`. Wird keine Zeile geändert → 412. Antwort 204 mit neuem ETag.

**Testen:** zweimal mit demselben `If-Match: "0"` → erst 204, dann 412.

**Stolpersteine:**

- Version nur im `WHERE` prüfen: Lesen und dann Schreiben wäre nicht sicher gegen Lost Updates.
- Reihenfolge: erst 404 prüfen, sonst kommt bei unbekannter ID fälschlich 422.
- `refine`-Optionen nicht `as const` deklarieren (readonly `path` passt nicht zum Zod-Typ).

**Commit:** `feat(pokemon): add put request with if-match to prevent lost updates`

---

## Schritt 6: Keycloak-Schutz

**Prompt:**

> Erstelle `src/security/roles-required.mts`: eine Middleware `rolesRequired(...roles)` mit
> `defineMiddleware` aus `hono/factory`. Sie liest den Bearer-Token, prüft ihn mit `jose`
> (`createRemoteJWKSet` auf `${KEYCLOAK_URL}/protocol/openid-connect/certs`, Issuer = KEYCLOAK_URL,
> RS256) und die Rollen unter `resource_access[CLIENT_ID].roles`. Ohne gültigen Token 401 mit
> `WWW-Authenticate: Bearer`, ohne Rolle 403, beides als Problem Details. Schütze POST und PUT mit
> der Rolle `admin`.

**Token holen:**

```powershell
(Invoke-RestMethod -Method Post -Uri http://localhost:8880/realms/pokemon/protocol/openid-connect/token -Body @{ grant_type='password'; client_id='pokemon-client'; client_secret='<CLIENT_SECRET aus .env>'; username='admin'; password='p' }).access_token
```

**Testen:** ohne Token 401, `user` 403, `admin` 204.

**Stolpersteine:**

- `node/callback-return`: in der Middleware `return await next();`.

**Commit:** `feat(security): protect post and put with keycloak admin role`

---

## Bruno-Collection

Liegt unter `extras/bruno/pokemon` (auf `main` aus `practice` holen:
`git checkout practice -- extras/bruno`).

- In VS Code die Bruno-Extension öffnen und den Ordner `extras/bruno/pokemon` als Collection öffnen.
- Environment `pokemon` auswählen (Client-Secret und Passwort sind dort eingetragen).
- SSL-Zertifikatsprüfung ausschalten (selbstsigniertes Zertifikat): Zahnrad unten links im
  Bruno-Bereich → Preferences → „SSL/TLS Certificate Verification“ aus.
- Ganze Collection im Terminal (bei der Build-Abfrage von pnpm einfach Enter):
  `cd extras\bruno\pokemon; pnpm dlx @usebruno/cli run --env pokemon --insecure; cd ..\..\..`
- Kein `auth: none` verwenden (wird nicht unterstützt): Requests ohne Token lassen `auth` weg.
- Ordner `Create` und `Update` holen den Token automatisch per OAuth 2 (Password Grant) als `admin`,
  `Create as user` als `user`, `Without token` schickt keinen Token.
- `Update` der Reihe nach ausführen (Runner): Request 1 legt ein Pokemon an, die weiteren ändern es.
- Jeder Request prüft per Assertion den erwarteten Statuscode.

## Abnahme

- Requests mit Bruno (HTTP/1.1) oder im Browser
- Daten in pgAdmin (http://localhost:8888) oder `pnpm db:studio` zeigen
- `pnpm lint` und `pnpm fmt:check` ohne Fehler
- Testdaten zurücksetzen: `docker exec -e PGPASSWORD=p pokemon-ki-postgres psql -h localhost -U pokemon -d pokemon -c "DELETE FROM pokemon WHERE id >= 1000;"`
