# portofolio

The Owner's portfolio site: a public site and an `/admin` area, with content in Postgres (see `GLOSSARY.md` and `docs/adr/`).

## Local setup

```sh
pnpm install
cp .env.example .env
pnpm db:up        # Postgres 18 in Docker, on port 5434
pnpm db:migrate   # migrates the dev and test databases
pnpm db:seed      # a starting Profile, and three Draft Projects
pnpm dev
```

## Signing in to `/admin`

Only the Owner can sign in, with GitHub. Fill in the sign-in settings in `.env` (see `.env.example`):

1. Create a GitHub OAuth app (GitHub → Settings → Developer settings → OAuth Apps) with the callback URL `http://localhost:3000/api/auth/callback/github`, and copy its client id and secret into `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.
2. Set `BETTER_AUTH_SECRET` (`openssl rand -base64 32`) and `BETTER_AUTH_URL`.
3. Set `OWNER_GITHUB_ACCOUNT_ID` to your numeric GitHub account id (the `id` at `https://api.github.com/users/<username>`). Every other account is refused; with it unset, everyone is.

In production, use a separate OAuth app whose callback URL is on the production domain.

## Uploading files

The Profile photo and CV are uploaded from `/admin` straight to Vercel Blob. Create a Blob store with **public** access (Vercel → Storage → Blob) and connect it to the project: Vercel then sets `BLOB_READ_WRITE_TOKEN` in production. For local development, copy that token into `.env` too (`vercel env pull` does it). Uploads go to the real store, even from localhost.

## Deploying

Vercel runs `pnpm vercel-build`, which applies pending migrations before `next build`, because the build prerenders pages from the database. A failed migration fails the deploy. The old version keeps serving until the new build goes live, so it briefly runs against the new schema. Adding columns is safe; to drop or rename one, first deploy code that no longer uses it, then the migration.

## Checks

```sh
pnpm typecheck
pnpm lint
pnpm test         # content module tests run against the real test database
```
