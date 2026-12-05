# Site content lives in a database and is edited through an admin area

The obvious setup for a personal portfolio is static content (MDX or JSON files in the repo), which needs no backend. We chose Postgres instead, with a sign-in-protected `/admin` area, because the Owner must be able to add and edit Projects, the Profile, Timeline Entries, Skills and Services from the browser without changing code or redeploying. That requirement makes a database, authentication and media storage necessary.

## Considered Options

- **MDX or JSON in the repo**: simplest and free to host, but every content change needs a commit and a deploy. Rejected because UI editing is a firm requirement.
- **Hosted headless CMS (Sanity, Contentful, etc.)**: provides editing out of the box, but adds a third-party dependency and an editing interface that doesn't match the site. Rejected in favour of the Postgres, Drizzle and Neon stack the Owner already uses elsewhere.

## Consequences

- Public pages read from the database, so they are rendered statically and revalidated when the Owner publishes a change, which keeps them fast.
- Only one account exists: the Owner signs in with GitHub, and every other GitHub account is refused. There is no sign-up flow.
