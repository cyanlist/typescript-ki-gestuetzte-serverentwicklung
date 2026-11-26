import { PokemonCreateSchema, PokemonUpdateSchema } from '../validation/pokemon-validation.mts';
import { create, update } from '../service/pokemon-write-service.mts';
import { problemDetails, status } from '../../problem-details.mts';
import { BadRequestError } from './errors.mts';
import { Hono } from 'hono';
import { rolesRequired } from '../../security/roles-required.mts';

export const router = new Hono();

const ID_PATTERN = /^[1-9]\d{0,9}$/u;

const parseJson = async (req: Readonly<{ json: () => Promise<unknown> }>) => {
    try {
        return await req.json();
    } catch {
        throw new BadRequestError('Request body is not valid JSON.');
    }
};

router.post('/', rolesRequired('admin'), async (c) => {
    const pokemon = PokemonCreateSchema.parse(await parseJson(c.req));
    const id = await create(pokemon);

    const baseUrl = c.req.url.replace(/\/$/u, '');
    c.header('Location', `${baseUrl}/${id}`);

    return c.body(null, 201);
});

router.put('/:id', rolesRequired('admin'), async (c) => {
    const id = c.req.param('id');

    if (!ID_PATTERN.test(id)) {
        return c.notFound();
    }

    const ifMatch = c.req.header('If-Match');

    if (ifMatch === undefined) {
        return problemDetails(c, status.preconditionRequired, {
            detail: 'Header "If-Match" is missing.',
        });
    }

    const pokemon = PokemonUpdateSchema.parse(await parseJson(c.req));
    const version = await update(Number(id), pokemon, ifMatch);

    c.header('ETag', `"${version}"`);

    return c.body(null, 204);
});
