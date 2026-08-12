# bufu.link

## Development

```sh
npm install
npm run dev
```

## Comment system (Cloudflare + D1)

This project supports article comments with these rules:

- comments are enabled on all articles
- email is optional
- content is user-provided (no moderation in this implementation)
- per-IP flood control: **max 10 comments per hour**

### Required Cloudflare bindings/secrets

In Cloudflare (Workers/Pages), configure:

1. **D1 binding**
   - Binding name: `DB`
   - Value: your D1 database

2. **Secrets**
   - `COMMENT_IP_PEPPER` — a long random secret (used to hash IP addresses before storage)
   - `ADMIN_SECRET` — secret for authenticating admin API requests

No external API keys are required for comments.

### Do I put `DB` in `.env`?

Short answer: **no** for production Cloudflare deploys.

- `DB` is a **Cloudflare binding** (an object), so it must be configured in Cloudflare/Wrangler, not as a plain string in `.env`.
- `COMMENT_IP_PEPPER` and `ADMIN_SECRET` are **secret strings**, so they can be configured as Cloudflare secrets, and for local non-Cloudflare runs you can place them in `.env`.

### D1 schema

Migrations are stored in `migrations/` and applied with:

```sh
npx wrangler d1 migrations apply bufulink_landing --remote
```

For local development:

```sh
npx wrangler d1 migrations apply bufulink_landing --local
```

### API routes

- `GET /api/articles/:slug/comments` — list comments for an article
- `POST /api/articles/:slug/comments` — submit a comment

`POST` body:

```json
{
  "authorName": "optional",
  "email": "optional@example.com",
  "body": "required"
}
```

If an IP posts more than 10 comments in the last rolling hour, API returns `429`.

### Linking an existing D1 DB in Cloudflare

If you already created the database, link it like this:

1. Find DB info (name + `database_id`)

```sh
npx wrangler d1 list
```

2. Add a D1 binding named `DB`

For **Workers** (`wrangler.toml`):

```toml
[[d1_databases]]
binding = "DB"
database_name = "<YOUR_DB_NAME>"
database_id = "<YOUR_DATABASE_ID>"
migrations_dir = "migrations"
```

For **Pages** (`wrangler.toml`):

```toml
[[env.production.d1_databases]]
binding = "DB"
database_name = "<YOUR_DB_NAME>"
database_id = "<YOUR_DATABASE_ID>"
```

3. Set secrets

```sh
npx wrangler secret put COMMENT_IP_PEPPER
npx wrangler secret put ADMIN_SECRET
```

4. Apply migrations

```sh
npx wrangler d1 migrations apply <YOUR_DB_NAME> --remote
```

### Worker deploy entrypoint

This repo deploys with `wrangler versions upload` using:

- `main = "worker.js"`
- `[assets].directory = "./build"`

`worker.js` bridges the SvelteKit server output from `build/server/*` to Cloudflare's `fetch` runtime and forwards static files via the `ASSETS` binding (mapping `/` to `/index.html` and client assets to `/client/*`).

The build script also copies `build/prerendered/index.html` to `build/index.html`. This prevents Cloudflare static hosting from incorrectly exposing `/prerendered/` as the site root when no top-level `index.html` is present.

Build + deploy:

```sh
npm run build
npx wrangler versions upload
```