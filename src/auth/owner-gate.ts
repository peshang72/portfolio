/**
 * The shape of better-auth's validateUserInfo input that the gate reads: the
 * raw GitHub profile rides along on every OAuth sign-in, sign-up and link.
 */
type SignInAttempt = {
  user: Record<string, unknown>;
  source: { action: string; method: string; oauth?: { providerId: string; profile?: Record<string, unknown> } };
};

export type GateResult = { error: string; errorDescription: string } | undefined;

const refused: GateResult = {
  error: "not_owner",
  errorDescription: "Only the Owner's GitHub account can sign in.",
};

/**
 * better-auth's `user.validateUserInfo` hook: lets through only the Owner's
 * GitHub account, recognised by its numeric account id (usernames and emails
 * can change). Every other account, and every other way in, is refused, so
 * nobody else can sign up. With no Owner configured, everyone is refused.
 */
export function ownerOnly(ownerGithubAccountId: string) {
  return ({ source }: SignInAttempt): GateResult => {
    if (!ownerGithubAccountId) return refused;
    if (source.method !== "oauth" || source.oauth?.providerId !== "github") return refused;
    const id = source.oauth.profile?.id;
    if (id === undefined || id === null || String(id) !== ownerGithubAccountId) return refused;
    return undefined;
  };
}
