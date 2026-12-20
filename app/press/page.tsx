import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import { ALL_GAMES, PLATFORM_LABEL, statusLabel, trailerUrl, type Game } from "@/lib/games";

const TITLE = "Press Kit";
const DESCRIPTION =
  "BLAKASH Press Kit: studio fact sheet, logos, and assets for our mobile and PC games.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.blakash.com/press" },
  openGraph: {
    type: "website",
    url: "https://www.blakash.com/press",
    siteName: "BLAKASH",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/Image/hak-hero-v1.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/Image/hak-hero-v1.png"],
  },
};

const sectionClass = "max-w-5xl mx-auto px-6";
const h2Class = "text-xl sm:text-2xl font-bold font-space mt-16 mb-6 text-bone";
const pressLink =
  "text-sm font-bold uppercase tracking-widest text-ash-300 hover:text-ember-400 border-b border-ash-500/40 hover:border-ember-400/60 pb-1 transition-colors duration-300";

const factSheet = [
  { label: "Studio Name", value: "BLAKASH Game Studio" },
  { label: "Founded", value: "2026" },
  { label: "Founder", value: "Arun Kumar, Founder & Game Director, BLAKASH Game Studio" },
  { label: "Location", value: "Chennai, India" },
  { label: "Platforms", value: "Mobile (Android) and PC" },
  { label: "Website", value: "blakash.com" },
  { label: "Contact", value: "connect@blakash.com" },
];

const logos = [
  { src: "/logo/logo-header.png", label: "Icon Mark", width: 112, height: 112 },
  { src: "/logo/HomePage_Logo.png", label: "Full Wordmark", width: 1720, height: 430 },
];

function GameFactSheet({ game }: { game: Game }) {
  const trailer = trailerUrl(game);

  return (
    <div
      className="rounded-xl border border-white/8 p-8"
      style={{ background: "rgba(255,255,255,0.02)" }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-20 h-20 rounded-2xl shrink-0 overflow-hidden border border-white/10 relative flex items-center justify-center bg-white/[0.03]">
          {game.icon ? (
            <Image
              src={game.icon}
              alt={`${game.title} icon`}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <span className="font-space font-black text-2xl text-ash-400/50" aria-hidden="true">
              {game.title.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-2xl font-bold font-space mb-2 text-bone">{game.title}</h3>
          <p className="font-mono text-xs tracking-widest uppercase text-ash-400/60 mb-3">
            {[
              PLATFORM_LABEL[game.platform].replace(" Games", ""),
              ...game.genre,
              game.engine,
              statusLabel(game),
            ]
              .filter(Boolean)
              .join(" | ")}
          </p>
          <p className="text-zinc-400 leading-7 max-w-xl">{game.summary}</p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4">
            <a href={`/games/${game.slug}`} className={pressLink}>
              Game Page
            </a>
            {game.playStore && (
              <a href={game.playStore} target="_blank" rel="noopener noreferrer" className={pressLink}>
                Google Play
              </a>
            )}
            {trailer && (
              <a href={trailer} target="_blank" rel="noopener noreferrer" className={pressLink}>
                Trailer
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PressKitPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="pt-32 sm:pt-40 pb-24">
        <div className={sectionClass}>
          <span className="font-mono text-xs tracking-[0.35em] uppercase text-ash-400/70 block mb-4">
            Press Kit
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold font-space mb-4 text-bone">
            BLAKASH Press Kit
          </h1>
          <p className="text-zinc-400 leading-7 max-w-2xl">
            Studio fact sheet, logos, and game assets for press coverage and partner use.
          </p>

          <h2 className={h2Class}>Fact Sheet</h2>
          <div
            className="rounded-xl border border-white/8 divide-y divide-white/8"
            style={{ background: "rgba(255,255,255,0.02)" }}
          >
            {factSheet.map((row) => (
              <div
                key={row.label}
                className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6 px-6 py-4"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-ash-400/70 sm:w-40 shrink-0">
                  {row.label}
                </span>
                <span className="text-zinc-300">{row.value}</span>
              </div>
            ))}
          </div>

          <h2 className={h2Class}>Logos</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {logos.map((logo) => (
              <div
                key={logo.src}
                className="rounded-xl border border-white/8 p-8 flex flex-col items-center gap-4"
                style={{ background: "rgba(255,255,255,0.02)" }}
              >
                <Image
                  src={logo.src}
                  alt={`BLAKASH ${logo.label}`}
                  width={logo.width}
                  height={logo.height}
                  sizes="(max-width: 640px) 80vw, 320px"
                  className="h-20 w-auto object-contain"
                />
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  {logo.label}
                </span>
              </div>
            ))}
          </div>

          <h2 className={h2Class}>Games</h2>
          <div className="grid gap-5">
            {ALL_GAMES.map((game) => (
              <GameFactSheet key={game.slug} game={game} />
            ))}
          </div>

          <p className="text-zinc-500 text-sm leading-7 mt-12">
            For interviews, assets, or other press inquiries, contact us at{" "}
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=connect@blakash.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ash-300 hover:text-ember-400 underline transition-colors duration-300"
            >
              connect@blakash.com
            </a>
            .
          </p>
        </div>
      </section>

      <ScrollToTop />
    </main>
  );
}
