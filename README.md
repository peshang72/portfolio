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

## Sending Inquiries

Visitors' Inquiries from the home page's contact form are emailed to the Profile's email through [Resend](https://resend.com), with replies going to the Visitor. Inquiries are not stored: the `inquiry_attempt` table keeps only a hash of each sender's IP address and when they sent, for the rate limit of 5 an hour, and forgets them after the hour.

1. In Resend, verify a domain you own and create an API key with sending access.
2. Set `RESEND_API_KEY`, and `INQUIRY_FROM_EMAIL` to an address on that domain, like `Portfolio <inquiries@example.com>`, in Vercel and in `.env`.

Until both are set, the Contact section shows the Profile's email in place of the form, which appears with the next deploy after they are. Locally, every Visitor shares one rate limit: only Vercel tells the site each Visitor's IP address.

## Search, link previews and analytics

Every public page has its own title, description and canonical URL, and a preview image that apps show beside a shared link. A Case Study's image is drawn from its Project's title and cover; a video cover gives way to an accent-tinted panel. `/sitemap.xml` lists the public pages and every Published Case Study, and `/robots.txt` keeps crawlers out of `/admin`.

These absolute URLs are built on the site's origin. On Vercel it is the production domain, so there is nothing to set; with a custom domain, set `SITE_URL` (like `https://example.com`) in Vercel and redeploy. A `SITE_URL` that is not a bare origin fails the build.

Page views go to Vercel Web Analytics, which sets no cookies, so the site needs no consent banner. Turn it on once in the Vercel project (Analytics → Enable); nothing is recorded until then, or locally.

## Deploying

Vercel runs `pnpm vercel-build`, which applies pending migrations before `next build`, because the build prerenders pages from the database. A failed migration fails the deploy. The old version keeps serving until the new build goes live, so it briefly runs against the new schema. Adding columns is safe; to drop or rename one, first deploy code that no longer uses it, then the migration.

## Checks

```sh
pnpm typecheck
pnpm lint
pnpm test         # content module tests run against the real test database
```
