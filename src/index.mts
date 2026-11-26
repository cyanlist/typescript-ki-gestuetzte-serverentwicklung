import { app } from './app.mts';
import { config } from './config/config.mts';
import { createSecureServer } from 'node:http2';
import { readFile } from 'node:fs/promises';
import { serve } from '@hono/node-server';

const tlsDir = new URL('config/tls/', import.meta.url);
const key = await readFile(new URL('key.pem', tlsDir), 'utf8');
const cert = await readFile(new URL('certificate.crt', tlsDir), 'utf8');

const { fetch } = app;
const { port } = config;

serve(
    {
        fetch,
        port,
        createServer: createSecureServer,
        serverOptions: {
            key,
            cert,
            minVersion: 'TLSv1.3',
            // HTTP/1.1 fallback for clients without HTTP/2 support, e.g. Bruno
            allowHTTP1: true,
        },
    },
    (info) => {
        console.log(`Server listening on https://localhost:${info.port}`);
    },
);
