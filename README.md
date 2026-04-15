# bufu.link

## Development

```sh
npm install
npm run dev
```

## Comment system (Cloudflare + D1)

This project now supports article comments with these rules:

- comments are enabled on all articles
- email is optional
- content is user-provided (no moderation in this implementation)
- per-IP flood control: **max 10 comments per hour**

### Required Cloudflare bindings/secrets

In Cloudflare (Workers/Pages), configure:

1. **D1 binding**
   - Binding name: `COMMENTS_DB`
   - Value: your D1 database

2. **Secret**
   - Name: `COMMENT_IP_PEPPER`
   - Value: a long random secret (used to hash IP addresses before storage)

No external API keys are required for comments.

### Do I put `COMMENTS_DB` in `.env`?

Short answer: **no** for production Cloudflare deploys.

- `COMMENTS_DB` is a **Cloudflare binding** (an object), so it must be configured in Cloudflare/Wrangler, not as a plain string in `.env`.
- `COMMENT_IP_PEPPER` is a **secret string**, so it can be configured as a Cloudflare secret, and for local non-Cloudflare runs you can place it in `.env` as `COMMENT_IP_PEPPER=...`.

### D1 schema

Apply this SQL to your D1 database:

```sql
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_slug TEXT NOT NULL,
  author_name TEXT NOT NULL,
  email TEXT,
  body TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_comments_article_created_at
  ON comments(article_slug, created_at);

CREATE INDEX IF NOT EXISTS idx_comments_ip_created_at
  ON comments(ip_hash, created_at);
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

2. Add a D1 binding named `COMMENTS_DB`

For **Workers** (`wrangler.toml`):

```toml
[[d1_databases]]
binding = "COMMENTS_DB"
database_name = "<YOUR_DB_NAME>"
database_id = "<YOUR_DATABASE_ID>"
```

For **Pages** (`wrangler.toml`):

```toml
[[env.production.d1_databases]]
binding = "COMMENTS_DB"
database_name = "<YOUR_DB_NAME>"
database_id = "<YOUR_DATABASE_ID>"
```

3. Set the IP pepper secret

```sh
npx wrangler secret put COMMENT_IP_PEPPER
```

4. Apply schema

```sh
npx wrangler d1 execute <YOUR_DB_NAME> --remote --file=./schema.sql
```

(Or paste the SQL from this README into the Cloudflare D1 SQL console.)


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

