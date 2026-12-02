import Link from "next/link";

export default function HomePage() {
  return (
    <main className="invite-atmosphere min-h-screen px-6 py-16 md:py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="animate-fade-up text-xs uppercase tracking-[0.35em] text-gold">
          Wedding e-invite
        </p>
        <h1 className="font-display animate-fade-up-delay mt-6 text-5xl leading-tight text-ink md:text-7xl">
          Omotola
          <span className="mt-2 block text-3xl font-normal italic text-ink-soft md:text-4xl">
            weds
          </span>
          Akinsola
        </h1>
        <p className="animate-fade-up-delay-2 mt-6 max-w-md text-base text-ink-soft md:text-lg">
          Personal invites, WhatsApp-ready links, printable QR cards, and a
          reliable door check-in — built for every guest, with or without a
          smartphone.
        </p>
        <div className="animate-fade-up-delay-2 no-print mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/admin"
            className="rounded-sm bg-ink px-6 py-3 text-sm font-medium text-paper transition hover:bg-ink-soft"
          >
            Couple admin
          </Link>
          <Link
            href="/scan"
            className="rounded-sm border border-ink/20 bg-paper/70 px-6 py-3 text-sm font-medium text-ink transition hover:border-gold hover:text-gold"
          >
            Door scanner
          </Link>
        </div>
      </div>
    </main>
  );
}
