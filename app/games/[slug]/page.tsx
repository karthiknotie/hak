import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import {
  GAMES,
  gameUrl,
  getGame,
  socialImage,
  statusLabel,
  trailerUrl,
  type Game,
} from "@/lib/games";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GAMES.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) return { title: "Game Not Found" };

  const title = `${game.title} | ${game.tagline.replace(/\.$/, "")}`;
  const image = socialImage(game);
  const wide = Boolean(game.hero);

  return {
    title,
    description: game.summary,
    alternates: { canonical: gameUrl(game) },
    openGraph: {
      type: "website",
      url: gameUrl(game),
      siteName: "BLAKASH",
      title,
      description: game.summary,
      images: image ? [image] : undefined,
    },
    twitter: {
      // A square icon gets cropped badly by a large card, so only games
      // with wide key art get one.
      card: wide ? "summary_large_image" : "summary",
      title,
      description: game.summary,
      images: image ? [image] : undefined,
    },
  };
}

function jsonLd(game: Game) {
  const shared = {
    "@context": "https://schema.org",
    name: game.title,
    url: gameUrl(game),
    description: game.summary,
    genre: game.genre,
    image: game.icon ? `https://www.blakash.com${game.icon}` : undefined,
    author: {
      "@type": "Organization",
      name: "BLAKASH",
      url: "https://www.blakash.com",
    },
  };

  if (game.platform === "mobile" && game.playStore) {
    return {
      ...shared,
      "@type": "MobileApplication",
      operatingSystem: "Android",
      applicationCategory: "GameApplication",
      installUrl: game.playStore,
      downloadUrl: game.playStore,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    };
  }

  return {
    ...shared,
    "@type": "VideoGame",
    gamePlatform: game.platform === "mobile" ? "Android" : "PC",
    applicationCategory: "Game",
  };
}

const outlineButton =
  "inline-flex items-center gap-3 h-14 px-10 font-bold text-sm uppercase tracking-widest border border-ash-500/50 text-ash-300 hover:text-bone hover:border-ember-400/60 transition-all duration-300";

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();

  const released = game.status === "released";
  const trailer = trailerUrl(game);

  return (
    <main className="min-h-screen bg-black text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(game)) }}
      />
      <Navbar />

      <section
        className="relative pt-32 sm:pt-40 pb-20 sm:pb-28 overflow-hidden"
        style={{ background: "#0a0806" }}
      >
        {game.hero ? (
          <div className="absolute inset-0 pointer-events-none">
            <Image
              src={game.hero}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, #0a0806 0%, rgba(10,8,6,0.75) 40%, #0a0806 100%)",
              }}
            />
          </div>
        ) : (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% 20%, rgba(142,147,149,0.06) 0%, transparent 70%)",
            }}
          />
        )}

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl mx-auto mb-8 overflow-hidden border border-white/10 relative flex items-center justify-center bg-white/[0.03]">
            {game.icon ? (
              <Image
                src={game.icon}
                alt={`${game.title} icon`}
                fill
                priority
                sizes="112px"
                className="object-cover"
              />
            ) : (
              <span className="font-space font-black text-3xl text-ash-400/50" aria-hidden="true">
                {game.title.charAt(0)}
              </span>
            )}
          </div>

          <span
            className={`font-mono text-xs tracking-[0.35em] uppercase block mb-5 ${
              released ? "text-ember-400/80" : "text-ash-400/70"
            }`}
          >
            {statusLabel(game)}
          </span>

          {game.logo ? (
            <>
              <h1 className="sr-only">{game.title}</h1>
              <Image
                src={game.logo}
                alt={game.title}
                width={860}
                height={287}
                priority
                sizes="(max-width: 640px) 90vw, 560px"
                className="w-full max-w-[340px] sm:max-w-[520px] h-auto mx-auto mb-2"
              />
            </>
          ) : (
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black font-space mb-2 text-bone">
              {game.title}
            </h1>
          )}

          {/* A logo image usually carries the tagline already — don't say it twice. */}
          {!game.logo && (
            <p className="font-space font-bold text-lg sm:text-xl text-ash-300 uppercase tracking-wide mt-4">
              {game.tagline}
            </p>
          )}

          <span className="font-mono text-xs tracking-widest uppercase text-ash-400/60 flex flex-wrap justify-center gap-x-2 mb-10 mt-6">
            {[game.platform === "mobile" ? "Mobile" : "PC", ...game.genre, game.engine]
              .filter(Boolean)
              .map((term, i) => (
                <span key={term} className="whitespace-nowrap">
                  {i > 0 && <span className="mr-2 text-ash-400/35">|</span>}
                  {term}
                </span>
              ))}
          </span>

          {released && game.playStore ? (
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <a
                href={game.playStore}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 h-14 px-10 font-bold text-sm uppercase tracking-widest text-bone transition-all duration-300 hover:shadow-[0_0_40px_rgba(217,74,30,0.4)]"
                style={{
                  borderRadius: "8px",
                  background:
                    "linear-gradient(135deg, rgba(217,74,30,0.9), rgba(156,51,21,0.9))",
                  boxShadow: "0 0 30px rgba(217,74,30,0.25)",
                }}
              >
                <i className="fa-brands fa-google-play text-lg" aria-hidden="true" />
                Get It On Google Play
              </a>
              {trailer && (
                <a
                  href={trailer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={outlineButton}
                  style={{ borderRadius: "8px" }}
                >
                  <i className="fa-brands fa-youtube text-lg" aria-hidden="true" />
                  Watch Trailer
                </a>
              )}
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 mb-12 px-6 py-3 rounded-full border border-ash-500/30 bg-black/50 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-ember-400 animate-pulse" />
              <span className="text-sm font-bold uppercase tracking-widest text-ash-300">
                {game.releaseWindow
                  ? `${game.platform === "mobile" ? "Google Play" : "PC"} · ${game.releaseWindow}`
                  : game.platform === "mobile"
                    ? "Coming To Google Play"
                    : "Coming To PC"}
              </span>
            </div>
          )}

          <p className="text-zinc-400 leading-8 text-lg max-w-xl mx-auto mb-4">
            {game.summary}
          </p>
          <p className="text-zinc-500 leading-7 max-w-xl mx-auto">{game.detail}</p>

          {game.features && game.features.length > 0 && (
            <ul className="mt-12 grid sm:grid-cols-2 gap-x-8 gap-y-4 text-left max-w-2xl mx-auto">
              {game.features.map((feature) => (
                <li key={feature} className="flex gap-3 text-zinc-400 leading-7">
                  <span className="text-ember-400/70 shrink-0" aria-hidden="true">
                    ◆
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          )}
        </div>

        {game.screenshots && game.screenshots.length > 0 && (
          <div className="relative z-10 max-w-6xl mx-auto px-6 mt-16">
            <h2 className="font-mono text-xs tracking-[0.3em] uppercase text-ash-400/70 mb-6 text-center">
              Screenshots
            </h2>
            <div className="flex flex-wrap justify-center gap-4">
              {game.screenshots.map((shot) => (
                <figure
                  key={shot.src}
                  className="rounded-xl overflow-hidden border border-white/10 relative aspect-video bg-black w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
                >
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                    className="object-cover"
                  />
                </figure>
              ))}
            </div>
          </div>
        )}

        {!game.trailerId && game.video && (
          <div className="relative z-10 max-w-4xl mx-auto px-6 mt-16">
            <h2 className="font-mono text-xs tracking-[0.3em] uppercase text-ash-400/70 mb-6 text-center">
              In Engine
            </h2>
            <div className="rounded-xl overflow-hidden border border-white/10 aspect-video bg-black">
              <video
                className="w-full h-full object-cover"
                src={game.video}
                poster={game.screenshots?.[0]?.src}
                controls
                playsInline
                preload="none"
              />
            </div>
          </div>
        )}

        {game.trailerId && (
          <div className="relative z-10 max-w-4xl mx-auto px-6 mt-16">
            <div className="rounded-xl overflow-hidden border border-white/10 aspect-video bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${game.trailerId}`}
                title={`${game.title} Official Trailer`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        )}

        <div className="relative z-10 max-w-3xl mx-auto px-6 mt-16 flex flex-wrap justify-center gap-4">
          <Link href="/#games" className={outlineButton} style={{ borderRadius: "8px" }}>
            ← All Games
          </Link>
          <Link href="/collaborate" className={outlineButton} style={{ borderRadius: "8px" }}>
            Work With Us <span>→</span>
          </Link>
        </div>
      </section>

      <ScrollToTop />
    </main>
  );
}
