import "server-only";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { serverEnv } from "../env";
import * as schema from "./schema";

const connectionString = serverEnv().DATABASE_URL;
const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\//.test(connectionString);

const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 10,
});

export const db = drizzle(pool, { schema });

export * from "./schema";

export type Database = typeof db;
