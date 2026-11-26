import { BadRequestError } from './errors.mts';
import { Hono } from 'hono';
import { PokemonCreateSchema } from '../validation/pokemon-validation.mts';
import { create } from '../service/pokemon-write-service.mts';

export const router = new Hono();

const parseJson = async (req: Readonly<{ json: () => Promise<unknown> }>) => {
    try {
        return await req.json();
    } catch {
        throw new BadRequestError('Request body is not valid JSON.');
    }
};

router.post('/', async (c) => {
    const pokemon = PokemonCreateSchema.parse(await parseJson(c.req));
    const id = await create(pokemon);

    const baseUrl = c.req.url.replace(/\/$/u, '');
    c.header('Location', `${baseUrl}/${id}`);
    return c.body(null, 201);
});
