import { ForbiddenError, UnauthorizedError } from './errors.mts';
import { type JWTPayload, createRemoteJWKSet, jwtVerify } from 'jose';
import { config } from '../config/config.mts';
import { defineMiddleware } from 'hono/factory';

export type Role = 'admin' | 'user';

const { clientId, keycloakUrl: issuer } = config;
const jwks = createRemoteJWKSet(new URL(`${issuer}/protocol/openid-connect/certs`));
const BEARER = /^Bearer (?<token>\S+)$/u;

const verify = async (authorization: string | undefined) => {
    const token = BEARER.exec(authorization ?? '')?.groups?.['token'];

    if (token === undefined) {
        throw new UnauthorizedError('Bearer token is missing.');
    }

    try {
        const { payload } = await jwtVerify(token, jwks, { issuer, algorithms: ['RS256'] });

        return payload;
    } catch {
        throw new UnauthorizedError('Bearer token is invalid or expired.');
    }
};

type KeycloakPayload = JWTPayload & {
    resource_access?: Record<string, { roles?: string[] } | undefined>;
};

const rolesOf = (payload: Readonly<KeycloakPayload>) =>
    payload.resource_access?.[clientId]?.roles ?? [];

export const rolesRequired = (...roles: readonly Role[]) =>
    defineMiddleware(async (c, next) => {
        const payload = await verify(c.req.header('Authorization'));
        const tokenRoles = rolesOf(payload);

        if (!roles.some((role) => tokenRoles.includes(role))) {
            throw new ForbiddenError(`One of the roles ${roles.join(', ')} is required.`);
        }

        return await next();
    });
