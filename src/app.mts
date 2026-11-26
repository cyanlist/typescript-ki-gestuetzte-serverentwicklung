import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { secureHeaders } from 'hono/secure-headers';

export const app = new Hono();

app.use(secureHeaders(), compress());

app.get('/health', (c) => c.json({ status: 'up' }));
