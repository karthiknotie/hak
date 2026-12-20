import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "That page doesn't exist on blakash.com.",
  robots: { index: false, follow: true },
};

const button =
  "inline-flex items-center gap-2 h-12 px-8 font-bold text-sm uppercase tracking-widest border border-ash-500/50 text-ash-300 hover:text-bone hover:border-ember-400/60 transition-all duration-300";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />

      <section
        className="flex-1 flex items-center justify-center px-6 pt-32 pb-24 text-center"
        style={{ background: "#0a0806" }}
      >
        <div className="max-w-lg">
          <span className="font-mono text-xs tracking-[0.35em] uppercase text-ash-400/70 block mb-5">
            Error 404
          </span>
          <h1 className="text-5xl sm:text-6xl font-black font-space mb-5 text-bone">
            Lost The Thread
          </h1>
          <p className="text-zinc-400 leading-8 mb-10">
            That page doesn&apos;t exist. It may have moved, or the link may be wrong.
            Our games are all still where you left them.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/" className={button} style={{ borderRadius: "8px" }}>
              ← Home
            </Link>
            <Link href="/#games" className={button} style={{ borderRadius: "8px" }}>
              Our Games
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
