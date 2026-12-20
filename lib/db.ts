import { neon } from "@neondatabase/serverless";

// Reads the Postgres connection string from whichever env var your
// provider sets. DATABASE_URL is the one documented in .env.example.
const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL;

export function isDbConfigured() {
  return Boolean(connectionString);
}

// Lazily created — avoids throwing at import time (e.g. during a local
// `npm run build`) when the env var isn't set yet.
let sqlClient: ReturnType<typeof neon> | null = null;
function getSql() {
  if (!connectionString) {
    throw new Error(
      "No database connection string found. Set DATABASE_URL (or POSTGRES_URL) in your environment."
    );
  }
  if (!sqlClient) sqlClient = neon(connectionString);
  return sqlClient;
}

let schemaReady: Promise<void> | null = null;

function ensureSchema() {
  if (!schemaReady) {
    const sql = getSql();
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS submissions (
          id SERIAL PRIMARY KEY,
          category TEXT NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          data JSONB NOT NULL DEFAULT '{}'::jsonb,
          read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS pageviews (
          id SERIAL PRIMARY KEY,
          path TEXT NOT NULL,
          referrer TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();

    // Never cache a rejection: one transient failure on a cold start would
    // otherwise poison every later request on this instance.
    schemaReady.catch(() => {
      schemaReady = null;
    });
  }
  return schemaReady;
}

export type Submission = {
  id: number;
  category: string;
  name: string;
  email: string;
  data: Record<string, string>;
  read: boolean;
  created_at: string;
};

export async function insertSubmission(input: {
  category: string;
  name: string;
  email: string;
  data: Record<string, string>;
}): Promise<Submission> {
  const sql = getSql();
  await ensureSchema();
  const rows = (await sql`
    INSERT INTO submissions (category, name, email, data)
    VALUES (${input.category}, ${input.name}, ${input.email}, ${JSON.stringify(input.data)}::jsonb)
    RETURNING id, category, name, email, data, read, created_at
  `) as Submission[];
  return rows[0];
}

export async function getSubmissions(): Promise<Submission[]> {
  const sql = getSql();
  await ensureSchema();
  const rows = await sql`
    SELECT id, category, name, email, data, read, created_at
    FROM submissions
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows as Submission[];
}

export async function markSubmissionRead(id: number, read: boolean) {
  const sql = getSql();
  await ensureSchema();
  await sql`UPDATE submissions SET read = ${read} WHERE id = ${id}`;
}

export async function deleteSubmission(id: number) {
  const sql = getSql();
  await ensureSchema();
  await sql`DELETE FROM submissions WHERE id = ${id}`;
}

export async function trackPageview(path: string, referrer: string | null) {
  const sql = getSql();
  await ensureSchema();
  await sql`INSERT INTO pageviews (path, referrer) VALUES (${path}, ${referrer})`;
}

export type AnalyticsSummary = {
  totalViews: number;
  uniquePaths: number;
  last7Days: { day: string; views: number }[];
  topPages: { path: string; views: number; percentage: number }[];
};

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const sql = getSql();
  await ensureSchema();

  const totalRows = (await sql`SELECT COUNT(*)::int AS count FROM pageviews`) as { count: number }[];
  const totalViews = totalRows[0]?.count ?? 0;

  const dailyRows = await sql`
    SELECT to_char(date_trunc('day', created_at), 'Dy') AS day,
           date_trunc('day', created_at) AS day_start,
           COUNT(*)::int AS views
    FROM pageviews
    WHERE created_at > now() - interval '7 days'
    GROUP BY day_start, day
    ORDER BY day_start ASC
  `;
  const last7Days = (dailyRows as { day: string; views: number }[]).map((r) => ({
    day: r.day,
    views: r.views,
  }));

  const topRows = await sql`
    SELECT path, COUNT(*)::int AS views
    FROM pageviews
    GROUP BY path
    ORDER BY views DESC
    LIMIT 8
  `;
  const topPages = (topRows as { path: string; views: number }[]).map((r) => ({
    path: r.path,
    views: r.views,
    percentage: totalViews > 0 ? Math.round((r.views / totalViews) * 1000) / 10 : 0,
  }));

  const uniqueRows = (await sql`SELECT COUNT(DISTINCT path)::int AS count FROM pageviews`) as { count: number }[];
  const uniquePaths = uniqueRows[0]?.count ?? 0;

  return { totalViews, uniquePaths, last7Days, topPages };
}

export type DashboardStats = {
  totalViews: number;
  views7Days: number;
  totalSubmissions: number;
  unreadSubmissions: number;
  topPages: { path: string; views: number }[];
  recentSubmissions: Pick<Submission, "id" | "name" | "category" | "read" | "created_at">[];
};

/** Everything the admin landing page shows. All of it is real. */
export async function getDashboardStats(): Promise<DashboardStats> {
  const sql = getSql();
  await ensureSchema();

  const [views, recentViews, subs, unread, top, recent] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM pageviews`,
    sql`SELECT COUNT(*)::int AS count FROM pageviews WHERE created_at > now() - interval '7 days'`,
    sql`SELECT COUNT(*)::int AS count FROM submissions`,
    sql`SELECT COUNT(*)::int AS count FROM submissions WHERE read = FALSE`,
    sql`SELECT path, COUNT(*)::int AS views FROM pageviews GROUP BY path ORDER BY views DESC LIMIT 5`,
    sql`SELECT id, name, category, read, created_at FROM submissions ORDER BY created_at DESC LIMIT 5`,
  ]);

  const count = (rows: unknown) => ((rows as { count: number }[])[0]?.count ?? 0);

  return {
    totalViews: count(views),
    views7Days: count(recentViews),
    totalSubmissions: count(subs),
    unreadSubmissions: count(unread),
    topPages: top as { path: string; views: number }[],
    recentSubmissions: recent as DashboardStats["recentSubmissions"],
  };
}
