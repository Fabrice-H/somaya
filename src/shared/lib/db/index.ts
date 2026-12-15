import "server-only";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { serverEnv } from "../env";
import * as schema from "./schema";

const rawConnectionString = serverEnv().DATABASE_URL;
const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\//.test(rawConnectionString);

const connectionString = stripSslQueryParams(rawConnectionString);

const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 10,
});

export const db = drizzle(pool, { schema });

export * from "./schema";

export type Database = typeof db;

function stripSslQueryParams(value: string): string {
  try {
    const url = new URL(value);
    url.searchParams.delete("sslmode");
    url.searchParams.delete("channel_binding");
    return url.toString();
  } catch {
    return value;
  }
}
