import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";

import { env } from "@/lib/env";
import * as schema from "./schema";

export type Database = NeonHttpDatabase<typeof schema>;

let client: Database | undefined;

/** Creates the Neon HTTP client on first use, so importing this file needs no DATABASE_URL. */
export function getDb(): Database {
  client ??= drizzle({ connection: env.DATABASE_URL, schema });
  return client;
}

/** Lazy proxy over getDb() so `db.select()...` works without eager connection setup. */
export const db: Database = new Proxy({} as Database, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
