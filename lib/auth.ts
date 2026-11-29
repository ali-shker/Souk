import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";

// Better Auth reads BETTER_AUTH_SECRET and BETTER_AUTH_URL from the environment itself.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
  },
  // nextCookies must be the last plugin.
  plugins: [nextCookies()],
});
