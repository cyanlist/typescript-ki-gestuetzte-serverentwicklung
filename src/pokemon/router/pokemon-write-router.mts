import { Hono, type HonoRequest } from 'hono';
import { PokemonCreateSchema, PokemonUpdateSchema } from '../validation/pokemon-validation.mts';
import { create, update } from '../service/pokemon-write-service.mts';
import { problemDetails, status } from '../../problem-details.mts';
import { BadRequestError } from './errors.mts';
import { rolesRequired } from '../../security/roles-required.mts';
import { type z } from 'zod';

export const router = new Hono();

const ID_PATTERN = /^[1-9]\d{0,9}$/u;

const parseBody = async <Output,>(req: HonoRequest, schema: z.ZodType<Output>) => {
    let json: unknown;

    try {
        json = await req.json();
    } catch {
        throw new BadRequestError('Request body is not valid JSON.');
    }

    return schema.parse(json);
};

router.post('/', rolesRequired('admin'), async (c) => {
    const pokemon = await parseBody(c.req, PokemonCreateSchema);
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

    const pokemon = await parseBody(c.req, PokemonUpdateSchema);
    const version = await update(Number(id), pokemon, ifMatch);

    c.header('ETag', `"${version}"`);

    return c.body(null, 204);
});
