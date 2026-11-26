import { config } from './config.mts';
import { drizzle } from 'drizzle-orm/node-postgres';
import { relations } from '../db/relations.mts';

export const db = drizzle(config.databaseUrl, { relations });
