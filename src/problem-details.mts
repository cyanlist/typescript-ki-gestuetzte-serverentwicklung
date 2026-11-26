import { type ContentfulStatusCode } from 'hono/utils/http-status';
import { type Context } from 'hono';

export const status = {
    badRequest: 400,
    unauthorized: 401,
    forbidden: 403,
    notFound: 404,
    preconditionFailed: 412,
    unprocessableContent: 422,
    preconditionRequired: 428,
    internalServerError: 500,
} as const;

const titles: Readonly<Record<number, string>> = {
    [status.badRequest]: 'Bad Request',
    [status.unauthorized]: 'Unauthorized',
    [status.forbidden]: 'Forbidden',
    [status.notFound]: 'Not Found',
    [status.preconditionFailed]: 'Precondition Failed',
    [status.unprocessableContent]: 'Unprocessable Content',
    [status.preconditionRequired]: 'Precondition Required',
    [status.internalServerError]: 'Internal Server Error',
};

// RFC 9457: https://www.rfc-editor.org/rfc/rfc9457
export const problemDetails = (
    c: Context,
    statusCode: ContentfulStatusCode,
    members: Readonly<{ detail?: string; [extension: string]: unknown }> = {},
) => {
    const body = {
        type: 'about:blank',
        title: titles[statusCode] ?? 'Error',
        status: statusCode,
        instance: c.req.path,
        ...members,
    };

    return c.body(JSON.stringify(body), statusCode, {
        'Content-Type': 'application/problem+json',
    });
};
