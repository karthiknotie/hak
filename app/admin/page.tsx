import Link from "next/link";
import { getDashboardStats, isDbConfigured } from "@/lib/db";
import { GAMES, statusLabel } from "@/lib/games";

export const dynamic = "force-dynamic";

const card = "rounded-xl border border-white/8 p-6";
const cardStyle = { background: "rgba(255,255,255,0.02)" };

function Stat({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: string;
}) {
  return (
    <div className={card} style={cardStyle}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">{label}</p>
          <p className="text-3xl font-bold font-space mt-2 text-bone">{value}</p>
          <p className="text-xs text-zinc-500 mt-1">{hint}</p>
        </div>
        <i className={`${icon} text-ash-400/60`} />
      </div>
    </div>
  );
}

export default async function AdminDashboard() {
  if (!isDbConfigured()) {
    return (
      <div className="max-w-[1400px] mx-auto space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold font-space">Dashboard</h1>
        <div
          className="rounded-xl border border-ember-500/30 p-8 text-center"
          style={{ background: "rgba(217,74,30,0.05)" }}
        >
          <i className="fa-solid fa-database text-3xl text-ember-400 mb-4" />
          <p className="text-zinc-300 mb-2">No database connected yet.</p>
          <p className="text-zinc-500 text-sm font-mono">
            Set DATABASE_URL in your environment to see real traffic and submissions here.
          </p>
        </div>
      </div>
    );
  }

  let stats;
  try {
    stats = await getDashboardStats();
  } catch {
    return (
      <div className="max-w-[1400px] mx-auto space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold font-space">Dashboard</h1>
        <div
          className="rounded-xl border border-red-500/30 p-8 text-center"
          style={{ background: "rgba(239,68,68,0.05)" }}
        >
          <i className="fa-solid fa-triangle-exclamation text-3xl text-red-400 mb-4" />
          <p className="text-zinc-300 mb-2">DATABASE_URL is set, but the query failed.</p>
          <p className="text-zinc-500 text-sm font-mono">
            Check the connection string and that the database is reachable.
          </p>
        </div>
      </div>
    );
  }

  const released = GAMES.filter((g) => g.status === "released").length;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-space">Dashboard</h1>
        <p className="text-zinc-500 text-sm font-mono mt-1">
          Every number on this page comes from the database.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat
          label="Total Pageviews"
          value={stats.totalViews.toLocaleString()}
          hint="All time"
          icon="fa-solid fa-eye"
        />
        <Stat
          label="Last 7 Days"
          value={stats.views7Days.toLocaleString()}
          hint="Pageviews this week"
          icon="fa-solid fa-chart-line"
        />
        <Stat
          label="Messages"
          value={stats.totalSubmissions.toLocaleString()}
          hint={`${stats.unreadSubmissions} unread`}
          icon="fa-solid fa-envelope"
        />
        <Stat
          label="Games"
          value={GAMES.length}
          hint={`${released} released · ${GAMES.length - released} in development`}
          icon="fa-solid fa-gamepad"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className={card} style={cardStyle}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold font-space text-bone">Recent Messages</h2>
            <Link href="/admin/messages" className="text-xs font-mono uppercase tracking-widest text-ash-400 hover:text-ember-400 transition-colors">
              View all →
            </Link>
          </div>
          {stats.recentSubmissions.length === 0 ? (
            <p className="text-zinc-500 text-sm">No submissions yet.</p>
          ) : (
            <ul className="divide-y divide-white/8">
              {stats.recentSubmissions.map((s) => (
                <li key={s.id} className="py-3 flex items-center gap-3">
                  {!s.read && <span className="w-1.5 h-1.5 rounded-full bg-ember-400 shrink-0" />}
                  <span className={`text-sm ${s.read ? "text-zinc-400" : "text-bone font-medium"}`}>
                    {s.name}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-600">
                    {s.category}
                  </span>
                  <span className="ml-auto text-xs text-zinc-600 font-mono">
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={card} style={cardStyle}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold font-space text-bone">Top Pages</h2>
            <Link href="/admin/analytics" className="text-xs font-mono uppercase tracking-widest text-ash-400 hover:text-ember-400 transition-colors">
              Analytics →
            </Link>
          </div>
          {stats.topPages.length === 0 ? (
            <p className="text-zinc-500 text-sm">No traffic recorded yet.</p>
          ) : (
            <ul className="divide-y divide-white/8">
              {stats.topPages.map((p) => (
                <li key={p.path} className="py-3 flex items-center gap-4">
                  <span className="font-mono text-sm text-zinc-400 truncate">{p.path}</span>
                  <span className="ml-auto text-sm text-bone font-medium">{p.views}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={card} style={cardStyle}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold font-space text-bone">Game Catalogue</h2>
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-600">
            Edit in lib/games.ts
          </span>
        </div>
        <ul className="divide-y divide-white/8">
          {GAMES.map((game) => (
            <li key={game.slug} className="py-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-sm text-bone font-medium">{game.title}</span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-600">
                {game.platform === "mobile" ? "Mobile" : "PC"}
              </span>
              <span
                className={`font-mono text-[11px] uppercase tracking-widest ${
                  game.status === "released" ? "text-ember-400/80" : "text-zinc-500"
                }`}
              >
                {statusLabel(game)}
              </span>
              <a
                href={`/games/${game.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-xs font-mono text-ash-400 hover:text-ember-400 transition-colors"
              >
                /games/{game.slug} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
