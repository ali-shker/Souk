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

let cached: Env | undefined;

function loadEnv(): Env {
  if (cached) return cached;
  if (shouldSkipValidation()) return process.env as unknown as Env;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
  }
  cached = parsed.data;
  return cached;
}

/** Typed, lazily validated env. Read it on the server only. */
export const env: Env = new Proxy({} as Env, {
  get(_target, key) {
    return loadEnv()[key as keyof Env];
  },
});
