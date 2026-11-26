import { Hono } from 'hono';
import { NotFoundError } from './pokemon/service/errors.mts';
import { ZodError } from 'zod';
import { compress } from 'hono/compress';
import { router as pokemonRouter } from './pokemon/router/pokemon-router.mts';
import { secureHeaders } from 'hono/secure-headers';

export const app = new Hono();

app.use(secureHeaders(), compress());

app.get('/health', (c) => c.json({ status: 'up' }));
app.route('/rest', pokemonRouter);

const BAD_REQUEST = 400;

// oxlint-disable-next-line promise/prefer-await-to-callbacks
app.onError((err, c) => {
    if (err instanceof NotFoundError) {
        return c.notFound();
    }
    if (err instanceof ZodError) {
        return c.json(err.issues, BAD_REQUEST);
    }
    console.error(err);
    return c.body(null, 500);
});
