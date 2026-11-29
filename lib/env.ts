import { z } from "zod";

/**
 * Server-side environment variables.
 *
 * Validation is lazy: nothing is checked until a value is read, so importing
 * this file (e.g. during `pnpm build` with no .env) never throws. Validation is
 * skipped entirely when SKIP_ENV_VALIDATION=1 or during the Next.js build phase.
 */
const envSchema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url(),
  BLOB_READ_WRITE_TOKEN: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.url(),
});

export type Env = z.infer<typeof envSchema>;

function shouldSkipValidation() {
  return (
    process.env.SKIP_ENV_VALIDATION === "1" ||
    process.env.NEXT_PHASE === "phase-production-build"
  );
}

const cached = new Map<keyof Env, unknown>();

/** Validates one variable on first read, so e.g. the catalog works before auth is configured. */
function readVar<K extends keyof Env>(key: K): Env[K] {
  if (shouldSkipValidation()) return process.env[key] as Env[K];
  if (cached.has(key)) return cached.get(key) as Env[K];

  const parsed = envSchema.shape[key].safeParse(process.env[key]);
  if (!parsed.success) {
    throw new Error(`Invalid environment variable ${key}:\n${z.prettifyError(parsed.error)}`);
  }
  cached.set(key, parsed.data);
  return parsed.data as Env[K];
}

/** Typed, lazily validated env (per variable). Read it on the server only. */
export const env: Env = new Proxy({} as Env, {
  get(_target, key) {
    if (typeof key !== "string" || !(key in envSchema.shape)) return undefined;
    return readVar(key as keyof Env);
  },
});
