import Image from "next/image";
import Link from "next/link";
import { statusLabel, trailerUrl, type Game } from "@/lib/games";

const linkClass =
  "inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-ash-300 hover:text-ember-400 border-b border-ash-500/40 hover:border-ember-400/60 pb-1 transition-colors duration-300 whitespace-nowrap";

/**
 * One title on a shelf.
 *
 * Below 768px the card collapses to a compact, tappable row: icon, status,
 * title, tagline, chevron. Everything else (summary, genre, buttons) lives one
 * tap away on the game page, so a phone shows the whole line-up at a glance
 * instead of four screens of scrolling. From 768px up the full card returns.
 */
function GameCard({ game }: { game: Game }) {
  const released = game.status === "released";
  const trailer = trailerUrl(game);

  return (
    <article
      className="relative min-w-0 flex flex-row items-center md:items-start gap-4 md:gap-6 rounded-xl md:rounded-2xl border border-white/8 p-4 md:p-7 transition-colors duration-300 hover:border-ember-400/30"
      style={{ background: "rgba(255,255,255,0.02)" }}
    >
      {/* Phones: the whole row is the link. Hidden at md, where the card has its own. */}
      <Link
        href={`/games/${game.slug}`}
        aria-label={`${game.title}: view details`}
        className="absolute inset-0 z-10 rounded-xl md:hidden"
      />

      <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl md:rounded-2xl shrink-0 overflow-hidden border border-white/10 relative flex items-center justify-center bg-white/[0.03]">
        {game.icon ? (
          <Image
            src={game.icon}
            alt={`${game.title} icon`}
            fill
            sizes="(max-width: 767px) 64px, 96px"
            className="object-cover"
          />
        ) : (
          <span className="font-space font-black text-xl md:text-2xl text-ash-400/50" aria-hidden="true">
            {game.title.charAt(0)}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <span
          className={`font-mono text-[10px] md:text-[11px] tracking-[0.25em] md:tracking-[0.3em] uppercase ${
            released ? "text-ember-400/80" : "text-ash-400/70"
          }`}
        >
          {statusLabel(game)}
          {game.releaseWindow && (
            <span className="hidden md:inline text-ash-400/50"> · {game.releaseWindow}</span>
          )}
        </span>

        <h4 className="text-lg md:text-3xl font-bold font-space mt-1 md:mt-2 text-bone">
          {game.title}
        </h4>

        <p className="font-space font-bold text-[11px] md:text-sm text-ash-300 uppercase tracking-wide mt-0.5 md:mt-1">
          {game.tagline}
        </p>

        <span className="hidden md:flex font-mono text-xs tracking-widest uppercase text-ash-400/60 flex-wrap gap-x-2 mt-3 mb-3">
          {game.genre.map((term, i) => (
            <span key={term} className="whitespace-nowrap">
              {i > 0 && <span className="mr-2 text-ash-400/35">·</span>}
              {term}
            </span>
          ))}
        </span>

        <p className="hidden md:block text-zinc-400 leading-7 mb-5">{game.summary}</p>

        <div className="hidden md:flex flex-wrap items-center gap-x-6 gap-y-3">
          {released && game.playStore && (
            <a
              href={game.playStore}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 h-11 px-6 font-bold text-sm uppercase tracking-widest text-bone transition-all duration-300 hover:shadow-[0_0_30px_rgba(217,74,30,0.35)]"
              style={{
                borderRadius: "8px",
                background: "linear-gradient(135deg, rgba(217,74,30,0.9), rgba(156,51,21,0.9))",
                boxShadow: "0 0 24px rgba(217,74,30,0.2)",
              }}
            >
              <i className="fa-brands fa-google-play" aria-hidden="true" /> Play Free
            </a>
          )}
          {trailer && (
            <a href={trailer} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <i className="fa-brands fa-youtube" aria-hidden="true" /> Trailer
            </a>
          )}
          <Link href={`/games/${game.slug}`} className={linkClass}>
            View Details <span>→</span>
          </Link>
        </div>
      </div>

      <span
        className="md:hidden shrink-0 text-ash-400/40 text-lg leading-none pr-0.5"
        aria-hidden="true"
      >
        →
      </span>
    </article>
  );
}

export default function GameShelf({
  title,
  games,
  className = "",
}: {
  title: string;
  games: Game[];
  className?: string;
}) {
  if (games.length === 0) return null;

  return (
    <div className={className}>
      <div className="flex items-center gap-4 md:gap-5 mb-5 md:mb-8">
        <h3 className="font-mono text-xs sm:text-sm tracking-[0.3em] uppercase text-ash-300 whitespace-nowrap">
          {title}
        </h3>
        <div
          className="h-px flex-1"
          style={{ background: "linear-gradient(to right, rgba(142,147,149,0.35), transparent)" }}
        />
        <span className="font-mono text-[11px] tracking-widest uppercase text-ash-400/50">
          {games.length} {games.length === 1 ? "Title" : "Titles"}
        </span>
      </div>

      <div className={`grid gap-3 md:gap-6 ${games.length > 1 ? "md:grid-cols-2" : ""}`}>
        {games.map((game) => (
          <GameCard key={game.slug} game={game} />
        ))}
      </div>
    </div>
  );
}
