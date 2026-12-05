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

const requiredSettings = [
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "OWNER_GITHUB_ACCOUNT_ID",
] as const;

function createAuth() {
  const missing = requiredSettings.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    throw new Error(
      `Sign-in is not set up: set ${missing.join(", ")} in .env (see "Signing in to /admin" in README.md), then restart the server.`,
    );
  }
  return betterAuth({
    // BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment.
    database: drizzleAdapter(appDb(), {
      provider: "pg",
      transaction: true,
      schema: { user: authUser, session: authSession, account: authAccount, verification: authVerification },
    }),
    socialProviders: {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID!,
        clientSecret: process.env.GITHUB_CLIENT_SECRET!,
        // better-auth needs an email, but GitHub returns none when the email is
        // private and the app lacks the email permission. The Owner is
        // recognised by account id, so GitHub's no-reply address will do.
        mapProfileToUser: (profile) =>
          profile.email ? {} : { email: `${profile.id}+${profile.login}@users.noreply.github.com` },
      },
    },
    // GitHub is the only way in, and only for the Owner: nobody can sign up.
    user: { validateUserInfo: ownerOnly(ownerGithubAccountId()) },
    // Lets server actions set and clear the session cookie.
    plugins: [nextCookies()],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

/** The app's better-auth instance, created on first use so builds need no sign-in settings. */
export function appAuth() {
  auth ??= createAuth();
  return auth;
}
