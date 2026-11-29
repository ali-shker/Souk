import { existsSync } from "node:fs";

import { defineConfig } from "drizzle-kit";

// drizzle-kit doesn't read Next's .env.local itself. loadEnvFile never
// overrides variables already set in the environment (e.g. in CI).
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

if (!process.env.DATABASE_URL) {
  console.warn("drizzle.config.ts: DATABASE_URL is not set (add it to .env.local).");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
