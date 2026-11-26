import { ForbiddenError, UnauthorizedError } from './security/errors.mts';
import {
    NotFoundError,
    PokedexNumberExistsError,
    VersionInvalidError,
    VersionOutdatedError,
} from './pokemon/service/errors.mts';
import { problemDetails, status } from './problem-details.mts';
import { BadRequestError } from './pokemon/router/errors.mts';
import { Hono } from 'hono';
import { ZodError } from 'zod';
import { compress } from 'hono/compress';
import { router as pokemonRouter } from './pokemon/router/pokemon-router.mts';
import { router as pokemonWriteRouter } from './pokemon/router/pokemon-write-router.mts';
import { secureHeaders } from 'hono/secure-headers';

export const app = new Hono();

app.use(secureHeaders(), compress());

app.get('/health', (c) => c.json({ status: 'up' }));

app.route('/rest', pokemonRouter);

app.route('/rest', pokemonWriteRouter);

app.notFound((c) => problemDetails(c, status.notFound));

// oxlint-disable-next-line promise/prefer-await-to-callbacks
app.onError((err, c) => {
    if (err instanceof NotFoundError) {
        return problemDetails(c, status.notFound, { detail: err.message });
    }

    if (err instanceof BadRequestError) {
        return problemDetails(c, status.badRequest, { detail: err.message });
    }

    if (err instanceof ZodError) {
        return problemDetails(c, status.unprocessableContent, {
            detail: 'Validation failed.',
            errors: err.issues,
        });
    }

    if (err instanceof PokedexNumberExistsError) {
        return problemDetails(c, status.unprocessableContent, { detail: err.message });
    }

    if (err instanceof VersionInvalidError || err instanceof VersionOutdatedError) {
        return problemDetails(c, status.preconditionFailed, { detail: err.message });
    }

    if (err instanceof UnauthorizedError) {
        c.header('WWW-Authenticate', 'Bearer');

        return problemDetails(c, status.unauthorized, { detail: err.message });
    }

    if (err instanceof ForbiddenError) {
        return problemDetails(c, status.forbidden, { detail: err.message });
    }

    console.error(err);

    return problemDetails(c, status.internalServerError);
});
