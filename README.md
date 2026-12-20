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

Hostinger is connected to this GitHub repo and deploys `main` automatically:
every push is cloned, built with `npm run build` on Node 22, and published to
blakash.com in a couple of minutes. Progress and build logs are under
**Websites → Deployments** in the Hostinger panel, which also has a
**Redeploy** button.

Set the environment variables from `.env.example` in the Hostinger panel, not
in git.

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
