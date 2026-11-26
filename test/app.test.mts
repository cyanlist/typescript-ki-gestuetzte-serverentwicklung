import { describe, expect, test } from 'vitest';
import { app } from '../src/app.mts';

const problemJson = 'application/problem+json';

describe('app', () => {
    test('GET /health reports up', async () => {
        const response = await app.request('/health');

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toStrictEqual({ status: 'up' });
    });

    test('unknown route returns problem details', async () => {
        const response = await app.request('/does-not-exist');

        expect(response.status).toBe(404);
        expect(response.headers.get('Content-Type')).toBe(problemJson);
        await expect(response.json()).resolves.toStrictEqual({
            type: 'about:blank',
            title: 'Not Found',
            status: 404,
            instance: '/does-not-exist',
        });
    });

    test.each(['0', 'abc', '01', '12345678901'])('GET /rest/%s is not found', async (id) => {
        const response = await app.request(`/rest/${id}`);

        expect(response.status).toBe(404);
    });

    test('GET /rest with an unknown type is unprocessable', async () => {
        const response = await app.request('/rest?type=XYZ');

        expect(response.status).toBe(422);
        await expect(response.json()).resolves.toMatchObject({ detail: 'Validation failed.' });
    });

    test('POST /rest without a token is unauthorized', async () => {
        const response = await app.request('/rest', { method: 'POST', body: '{}' });

        expect(response.status).toBe(401);
        expect(response.headers.get('WWW-Authenticate')).toBe('Bearer');
        await expect(response.json()).resolves.toMatchObject({
            detail: 'Bearer token is missing.',
        });
    });

    test('PUT /rest/:id with a non-bearer header is unauthorized', async () => {
        const response = await app.request('/rest/1', {
            method: 'PUT',
            headers: { Authorization: 'Basic dXNlcjpw' },
        });

        expect(response.status).toBe(401);
    });

    test('responses carry secure headers', async () => {
        const response = await app.request('/health');

        expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    });
});
