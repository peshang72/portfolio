# portofolio

The Owner's portfolio site: a public site and an `/admin` area, with content in Postgres (see `GLOSSARY.md` and `docs/adr/`).

## Local setup

```sh
pnpm install
cp .env.example .env
pnpm db:up        # Postgres 18 in Docker, on port 5434
pnpm db:migrate   # migrates the dev and test databases
pnpm db:seed      # a starting Profile with the default accent
pnpm dev
```

## Checks

```sh
pnpm typecheck
pnpm lint
pnpm test         # content module tests run against the real test database
```
