import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { appDb } from "@/db/app-db";
import { authAccount, authSession, authUser, authVerification } from "@/db/schema";
import { ownerOnly } from "./owner-gate";

/** The Owner's GitHub account id (OWNER_GITHUB_ACCOUNT_ID), or "" when unset, which refuses everyone. */
export function ownerGithubAccountId(): string {
  return process.env.OWNER_GITHUB_ACCOUNT_ID?.trim() ?? "";
}

function createAuth() {
  return betterAuth({
    // BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment.
    database: drizzleAdapter(appDb(), {
      provider: "pg",
      transaction: true,
      schema: { user: authUser, session: authSession, account: authAccount, verification: authVerification },
    }),
    socialProviders: {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID ?? "",
        clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      },
    },
    // GitHub is the only way in, and only for the Owner: nobody can sign up.
    user: { validateUserInfo: ownerOnly(ownerGithubAccountId()) },
    // Lets server actions set and clear the session cookie.
    plugins: [nextCookies()],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

/** The app's better-auth instance, created on first use so builds need no auth settings. */
export function appAuth() {
  auth ??= createAuth();
  return auth;
}
