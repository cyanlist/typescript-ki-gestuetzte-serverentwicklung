import { find, findById } from '../service/pokemon-service.mts';
import { Hono } from 'hono';
import { SearchParamsSchema } from '../validation/pokemon-validation.mts';

export const router = new Hono();

const ID_PATTERN = /^[1-9]\d{0,9}$/u;

router.get('/:id', async (c) => {
    const id = c.req.param('id');

    if (!ID_PATTERN.test(id)) {
        return c.notFound();
    }

    const pokemon = await findById(Number(id));

    const etag = `"${pokemon.version}"`;

    if (c.req.header('If-None-Match') === etag) {
        return c.body(null, 304);
    }

    c.header('ETag', etag);

    return c.json(pokemon);
});

router.get('/', async (c) => {
    const searchParams = SearchParamsSchema.parse(c.req.query());
    const pokemons = await find(searchParams);

    return c.json(pokemons);
});
