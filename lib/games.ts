// ──────────────────────────────────────────────────────────────────────
// The BLAKASH game catalogue. This file is the single source of truth:
// the home page sections, every /games/<slug> page, the press kit and the
// sitemap are all generated from it.
//
// To add a game: drop its art in /public/Games (mobile) or /public/projects
// (PC), add one entry to GAMES below, and that's the whole job — a page,
// metadata, structured data and a sitemap entry all appear on their own.
// ──────────────────────────────────────────────────────────────────────

export const SITE_URL = "https://www.blakash.com";

export type Platform = "mobile" | "pc";
export type GameStatus = "released" | "in-development";

export type Game = {
  /** URL segment: /games/<slug>. Changing this breaks existing links. */
  slug: string;
  title: string;
  /** Short line under the title, e.g. "Science Has A Cost." */
  tagline: string;
  platform: Platform;
  status: GameStatus;
  /** Genre chips shown under the tagline. */
  genre: string[];
  engine?: string;
  /** One or two sentences. Used on the home card and as the meta description. */
  summary: string;
  /** A second paragraph shown only on the game's own page. */
  detail: string;
  /** Bullet points on the game page. Leave empty to hide the list. */
  features?: string[];
  /** Square art — card thumbnails and the game page header. */
  icon?: string;
  /** Wide art — the home page feature block and social preview. */
  hero?: string;
  /** Transparent wordmark, shown in place of plain text when present. */
  logo?: string;
  /** Gallery on the game page. Wide shots (16:9) look best. */
  screenshots?: { src: string; alt: string }[];
  playStore?: string;
  trailerId?: string;
  /** A self-hosted clip, for a title with no YouTube trailer yet. */
  video?: string;
  /** For unreleased games, e.g. "Early 2027". Shown instead of a store button. */
  releaseWindow?: string;
  /** Larger = more prominent in its section and in the sitemap. */
  weight: number;
};

export const GAMES: Game[] = [
  {
    slug: "doodle-tow",
    title: "Doodle Tow",
    tagline: "Draw & Drive.",
    platform: "mobile",
    status: "released",
    genre: ["Driving", "Puzzle", "Casual"],
    summary:
      "Draw the road while you drive. 200 levels in 4 doodle worlds, boss fights, the endless Doodle Run, daily challenges and 10 vehicles with special powers.",
    detail:
      "Free to play on Android, available now on Google Play.",
    features: [
      "200 levels across 4 hand-drawn doodle worlds",
      "Boss fights at the end of every world",
      "Doodle Run, an endless mode that never repeats",
      "Daily challenges for regular players",
      "10 vehicles, each with its own special power",
    ],
    icon: "/Games/Mobile_Games/DoodleTow/Gameicon.png",
    screenshots: [
      { src: "/Games/Mobile_Games/DoodleTow/screens/01-draw-the-road.webp", alt: "Drawing a road in ink while the tow truck drives over it" },
      { src: "/Games/Mobile_Games/DoodleTow/screens/02-crazy-jumps.webp", alt: "A clutch mid-air save, scoring a x2 combo" },
      { src: "/Games/Mobile_Games/DoodleTow/screens/03-giant-eraser.webp", alt: "Outrunning a giant eraser chasing the truck" },
      { src: "/Games/Mobile_Games/DoodleTow/screens/04-red-light.webp", alt: "Stopping at a red light before the road gets scribbled out" },
      { src: "/Games/Mobile_Games/DoodleTow/screens/05-giant-boss.webp", alt: "A giant crane boss fight at the end of a world" },
      { src: "/Games/Mobile_Games/DoodleTow/screens/06-magic-pens.webp", alt: "Magic pens that make drawn lines bounce, stick and smash" },
      { src: "/Games/Mobile_Games/DoodleTow/screens/07-beat-the-clock.webp", alt: "A timed level that ends with parking the truck" },
    ],
    playStore: "https://play.google.com/store/apps/details?id=com.blakash.doodletow",
    trailerId: "y29yCwpbNa0",
    weight: 100,
  },
  {
    slug: "droplets",
    title: "Droplets",
    tagline: "Numbers Create Chaos.",
    platform: "mobile",
    status: "in-development",
    genre: ["Arcade Puzzle", "2D", "Time Pressure"],
    engine: "Unity",
    summary:
      "A fast, neon-lit 2D puzzle game: catch falling eggs to reveal hidden numbers, spend them drawing your own connected block shapes, and keep the grid alive while every missed drop spawns chaos.",
    detail:
      "Droplets is in development for Android, targeting a release at the end of January or the start of February 2027. The core mechanic is locked and the visual direction is set; levels, modes and balance are still being tuned.",
    releaseWindow: "Jan to Feb 2027",
    features: [
      "Draw your own connected shapes instead of taking preset pieces",
      "Hidden-number eggs that have to be caught before the chance passes",
      "Every miss corrupts the grid and becomes a problem to work around",
      "Speed climbs gradually, rewarding planning over fast tapping",
      "Single player and offline-first",
    ],
    icon: "/Games/Mobile_Games/Droplets/droplets-egg.png",
    logo: "/Games/Mobile_Games/Droplets/droplets-logo.png",
    weight: 90,
  },
  {
    slug: "mr-edward",
    title: "Mr. Edward",
    tagline: "Science Has A Cost.",
    platform: "pc",
    status: "in-development",
    genre: ["Action", "Survival", "Story Rich"],
    engine: "Unreal Engine 5",
    summary:
      "A story-driven action experience where experiments, morality, and survival collide.",
    detail:
      "Mr. Edward is currently in development. Full details, screenshots, and a release window will be announced as the project progresses.",
    icon: "/Games/PC_Games/MrEdward/icon.png",
    hero: "/Games/PC_Games/MrEdward/icon.png",
    weight: 70,
  },
  {
    slug: "night-of-the-shattered-orb",
    title: "Night of the Shattered Orb",
    tagline: "Seven Fragments. One Night.",
    platform: "pc",
    status: "in-development",
    genre: ["Stealth", "Third Person", "Fantasy"],
    engine: "Unreal Engine 5",
    summary:
      "A third-person stealth game. Play a goblin slipping through a rat-folk village after dark to recover seven fragments of a shattered orb. Every guard that catches you ends the night.",
    detail:
      "Night of the Shattered Orb is in development. The goblin, the rat guards and the village are built; levels and the final chase are still being assembled.",
    features: [
      "Seven orb fragments to find across one night",
      "Guards that see, hear and smell you, and one catch ends the night",
      "Vault, climb, hang and swing your way across the rooftops",
      "Throw stones and topple barrels to pull guards out of position",
    ],
    icon: "/Games/PC_Games/ShatteredOrb/icon.webp",
    hero: "/Games/PC_Games/ShatteredOrb/screens/01-village.webp",
    video: "/Games/PC_Games/ShatteredOrb/flythrough.mp4",
    screenshots: [
      {
        src: "/Games/PC_Games/ShatteredOrb/screens/01-village.webp",
        alt: "The rat-folk village at night, lantern light in the windows",
      },
      {
        src: "/Games/PC_Games/ShatteredOrb/screens/02-rooftops.webp",
        alt: "Timber rooftops and alleys above the village square",
      },
      {
        src: "/Games/PC_Games/ShatteredOrb/screens/03-totem-plaza.webp",
        alt: "The lit totem in the village square, guards on patrol",
      },
    ],
    weight: 80,
  },
];

const byWeight = (a: Game, b: Game) => b.weight - a.weight;

export const MOBILE_GAMES = GAMES.filter((g) => g.platform === "mobile").sort(byWeight);
export const PC_GAMES = GAMES.filter((g) => g.platform === "pc").sort(byWeight);

/** Every title, mobile shelf first, each shelf in its display order. */
export const ALL_GAMES = [...MOBILE_GAMES, ...PC_GAMES];

export function getGame(slug: string): Game | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function gameUrl(game: Game) {
  return `${SITE_URL}/games/${game.slug}`;
}

export function trailerUrl(game: Game) {
  return game.trailerId ? `https://youtu.be/${game.trailerId}` : undefined;
}

export function statusLabel(game: Game) {
  return game.status === "released" ? "Out Now" : "In Development";
}

/** The wide image a social card should use, falling back to the square art. */
export function socialImage(game: Game) {
  return game.hero ?? game.icon;
}

export const PLATFORM_LABEL: Record<Platform, string> = {
  mobile: "Mobile Games",
  pc: "PC Games",
};
