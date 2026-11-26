import { type Context } from 'hono';
import { type ZodError } from 'zod';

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

type StatusCode = (typeof status)[keyof typeof status];

const titles = {
    [status.badRequest]: 'Bad Request',
    [status.unauthorized]: 'Unauthorized',
    [status.forbidden]: 'Forbidden',
    [status.notFound]: 'Not Found',
    [status.preconditionFailed]: 'Precondition Failed',
    [status.unprocessableContent]: 'Unprocessable Content',
    [status.preconditionRequired]: 'Precondition Required',
    [status.internalServerError]: 'Internal Server Error',
} as const satisfies Readonly<Record<StatusCode, string>>;

type ProblemMembers = Readonly<{
    detail?: string;
    errors?: ZodError['issues'];
}>;

// RFC 9457: https://www.rfc-editor.org/rfc/rfc9457
export const problemDetails = (
    c: Context,
    statusCode: StatusCode,
    members: ProblemMembers = {},
) => {
    const body = {
        type: 'about:blank',
        title: titles[statusCode],
        status: statusCode,
        instance: c.req.path,
        ...members,
    };

    return c.body(JSON.stringify(body), statusCode, {
        'Content-Type': 'application/problem+json',
    });
};
