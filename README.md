# BLAKASH Game Studio — blakash.com

The studio website: game catalogue, press kit, collaboration form, and a small
admin area for messages and traffic.

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Postgres (Neon driver) · Resend.

## Running it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

The site runs without any environment variables — the collaboration form and
the admin area simply report that they aren't configured yet.

```bash
npm run build   # production build
npm run lint    # eslint; the build does not fail on lint, so run it yourself
```

## Adding a game

`lib/games.ts` is the single source of truth for the catalogue. Add one entry
to `GAMES` and you automatically get:

- a card in the Mobile or PC shelf on the home page,
- a full page at `/games/<slug>` with metadata, Open Graph tags and JSON-LD,
- an entry in the press kit and in `sitemap.xml`.

Put the art under `public/Games/Mobile_Games/<Game>/` or
`public/Games/PC_Games/<Game>/`, with screenshots in a `screens/` subfolder.
Keep the full-resolution original in `design/` (not served) so the art can be
re-exported later. `icon` should be square, `hero` wide, and `logo` a
transparent wordmark.
Set `status: "released"` plus a `playStore` URL and the store button appears;
add a `trailerId` and the YouTube embed appears.

There is no CMS for game content. The admin area does not edit it.

## Admin area

`/admin` is protected by a single password in `ADMIN_PASSWORD`, checked in
`app/api/admin/login/route.ts`, with a signed cookie session (`lib/adminAuth.ts`)
enforced for every `/admin` and `/api/admin` route by `proxy.ts`.

It has three screens, and all three show real data:

- **Dashboard** — pageviews, submissions, and the game catalogue.
- **Analytics** — traffic from the `pageviews` table.
- **Messages** — collaboration form submissions.

Login is limited to 5 attempts per IP per 15 minutes; the collaboration form to
5 per hour; the tracking beacon to 60 per minute (`lib/rateLimit.ts`). Those
counters live in process memory, which works because the site runs as one
long-lived Node process. **If this ever moves to a serverless host, replace the
Map in `lib/rateLimit.ts` with Redis or a Postgres table** — per-request
instances would make it a no-op.

## Database

Postgres via `DATABASE_URL`. Two tables, created automatically on first use:
`submissions` and `pageviews` (see `lib/db.ts`). Nothing else is stored.

Earlier versions also created `projects`, `portfolio_items` and `admin_settings`
for a CMS that was never wired to the public site. Those tables are no longer
read or written; drop them when convenient.

## Deployment (Hostinger)

Every push to `main` deploys automatically: `.github/workflows/deploy.yml`
SSHes into the VPS and runs `deploy.sh` in the app folder there. The script
pulls `main`, runs `npm ci` and `npm run build`, assembles the standalone server
into `release/`, and reloads it under pm2 (`ecosystem.config.js`, process name
`blakash`). The live site keeps serving from `release/` while the new build is
made. To deploy by hand, SSH in and run `bash deploy.sh` in the app folder. To
re-run a deploy, use **Actions → Deploy to VPS → Run workflow** on GitHub.

`next.config.ts` sets `output: "standalone"`, so `next start` will **not** work;
pm2 runs `release/server.js`. The server listens on `PORT` (default 3000).

Secrets live in `.env` in the app folder on the server (see `.env.example`).
pm2 reads it on every deploy. After editing it by hand, run
`pm2 reload ecosystem.config.js --update-env`.

The workflow needs these GitHub repository secrets (Settings → Secrets and
variables → Actions):

| Secret | Value |
| --- | --- |
| `VPS_HOST` | Server IP or hostname |
| `VPS_USER` | SSH user that owns the app folder |
| `VPS_SSH_KEY` | Private key whose public half is in that user's `~/.ssh/authorized_keys` |
| `VPS_PORT` | SSH port (optional, default 22) |
| `APP_DIR` | Absolute path of the app folder, e.g. `/var/www/blakash` |

`sharp` is a dependency because `next/image` needs it to optimise images on a
self-hosted server.

## Environment variables

| Variable | Needed for |
| --- | --- |
| `ADMIN_PASSWORD` | Logging in at `/admin` |
| `ADMIN_SESSION_SECRET` | Signing admin session cookies |
| `DATABASE_URL` | Submissions and analytics |
| `RESEND_API_KEY` | Emailing new submissions |
| `ADMIN_NOTIFICATION_EMAIL` | Where those emails go |
