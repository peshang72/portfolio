/**
 * Who is asking the content module: a signed-in GitHub account, or no one (a
 * Visitor). Writes will be refused unless this is the Owner, who is
 * recognised by GitHub account id: usernames and emails can change.
 */
export type Session = { githubAccountId: string } | null;
