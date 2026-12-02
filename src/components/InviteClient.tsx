"use client";

import { useMemo, useState } from "react";
import { openWhatsAppInvite } from "@/lib/whatsapp";
import type { EventRow, GuestRow, RsvpStatus } from "@/lib/types";

type Props = {
  token: string;
  initialGuest: GuestRow;
  event: EventRow | null;
};

export function InviteClient({ token, initialGuest, event }: Props) {
  const [guest, setGuest] = useState(initialGuest);
  const [partySize, setPartySize] = useState(initialGuest.party_size || 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsAppHint, setWhatsAppHint] = useState<string | null>(null);

  const couple = event?.couple_names || "Omotola & Akinsola";
  const dateLabel = useMemo(() => {
    if (!event?.event_date) return null;
    try {
      return new Date(event.event_date + "T12:00:00").toLocaleDateString(
        undefined,
        { weekday: "long", year: "numeric", month: "long", day: "numeric" }
      );
    } catch {
      return event.event_date;
    }
  }, [event?.event_date]);

  function sendQrToWhatsApp(nextGuest: GuestRow = guest) {
    const share = openWhatsAppInvite({
      guestName: nextGuest.full_name,
      coupleNames: couple,
      phone: nextGuest.phone,
      token,
      doorCode: nextGuest.door_code,
      kind: "accepted_qr",
    });
    setWhatsAppHint(
      share.hasPhone
        ? `WhatsApp opened for ${share.phoneDisplay}. Tap Send to keep your QR + door code in that chat.`
        : "WhatsApp opened with your QR links. Choose your chat (or Message yourself) and tap Send."
    );
  }

  async function submitRsvp(status: RsvpStatus) {
    setLoading(true);
    setError(null);
    setWhatsAppHint(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          status,
          party_size: status === "accepted" ? partySize : guest.party_size,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "RSVP failed");
      const nextGuest = data.guest as GuestRow;
      setGuest(nextGuest);

      // After accept, open WhatsApp with QR page + QR image links
      if (status === "accepted") {
        // Small delay so the UI can paint the QR first
        setTimeout(() => sendQrToWhatsApp(nextGuest), 400);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "RSVP failed");
    } finally {
      setLoading(false);
    }
  }

  const qrSrc = `/api/qr/${token}`;
  const showQr = guest.rsvp_status === "accepted";

  return (
    <main className="invite-atmosphere min-h-screen px-5 py-12 md:py-20">
      <article className="print-card mx-auto max-w-lg bg-paper/80 px-6 py-10 shadow-[0_20px_60px_rgba(26,24,20,0.08)] backdrop-blur-sm md:px-10 md:py-14">
        <header className="text-center">
          <p className="animate-fade-up text-[11px] uppercase tracking-[0.4em] text-gold">
            Together with their families
          </p>
          <h1 className="font-display animate-fade-up-delay mt-5 text-5xl leading-none text-ink md:text-6xl">
            Omotola
          </h1>
          <p className="font-display animate-fade-up-delay mt-2 text-2xl italic text-ink-soft">
            weds
          </p>
          <h1 className="font-display animate-fade-up-delay mt-2 text-5xl leading-none text-ink md:text-6xl">
            Akinsola
          </h1>
        </header>

        <section className="animate-fade-up-delay-2 mt-10 border-y border-gold/30 py-6 text-center">
          <p className="text-sm text-ink-soft">
            Dear <span className="font-medium text-ink">{guest.full_name}</span>,
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            You are warmly invited to celebrate the wedding of {couple}.
          </p>
          {dateLabel && (
            <p className="font-display mt-5 text-xl text-ink">{dateLabel}</p>
          )}
          {(event?.venue_name || event?.venue_address) && (
            <p className="mt-2 text-sm text-ink-soft">
              {[event?.venue_name, event?.venue_address]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          {event?.dress_code && (
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-gold">
              {event.dress_code}
            </p>
          )}
        </section>

        <section className="no-print mt-8">
          <h2 className="font-display text-center text-2xl text-ink">RSVP</h2>
          <p className="mt-2 text-center text-sm text-ink-soft">
            Kindly let us know if you will join us. After you Accept, your
            entrance QR can be sent to WhatsApp.
          </p>

          {guest.rsvp_status === "pending" && (
            <div className="mt-6 space-y-4">
              <label className="block text-sm text-ink-soft">
                Party size
                <select
                  className="mt-1 w-full border border-ink/15 bg-paper px-3 py-2 text-ink"
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submitRsvp("accepted")}
                  className="flex-1 bg-ink px-4 py-3 text-sm font-medium text-paper disabled:opacity-60"
                >
                  Accept
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submitRsvp("declined")}
                  className="flex-1 border border-ink/20 px-4 py-3 text-sm font-medium text-ink disabled:opacity-60"
                >
                  Decline
                </button>
              </div>
            </div>
          )}

          {guest.rsvp_status === "accepted" && (
            <p className="mt-4 rounded-sm bg-allow/10 px-4 py-3 text-center text-sm text-allow">
              Thank you — we look forward to seeing you
              {guest.party_size > 1 ? ` (party of ${guest.party_size})` : ""}.
            </p>
          )}
          {guest.rsvp_status === "declined" && (
            <p className="mt-4 rounded-sm bg-deny/10 px-4 py-3 text-center text-sm text-deny">
              We will miss you. Thank you for letting us know.
            </p>
          )}

          {guest.rsvp_status !== "pending" && (
            <button
              type="button"
              disabled={loading}
              className="mt-4 w-full text-xs text-ink-soft underline"
              onClick={() =>
                submitRsvp(
                  guest.rsvp_status === "accepted" ? "declined" : "accepted"
                )
              }
            >
              Change RSVP
            </button>
          )}

          {error && (
            <p className="mt-3 text-center text-sm text-deny">{error}</p>
          )}
          {whatsAppHint && (
            <p className="mt-3 text-center text-sm text-allow">{whatsAppHint}</p>
          )}
        </section>

        {showQr && (
          <section className="animate-soft-reveal mt-10 text-center">
            <h2 className="font-display text-2xl text-ink">Your entrance QR</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Show this at the door — or send it to WhatsApp / print for guests
              without a smartphone.
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSrc}
              alt="Entrance QR code"
              className="mx-auto mt-6 h-56 w-56 bg-paper p-3"
            />
            <p className="mt-3 font-mono text-xs tracking-widest text-ink-soft">
              Door code: {guest.door_code}
            </p>
            <div className="no-print mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => sendQrToWhatsApp()}
                className="bg-allow px-4 py-2 text-sm text-paper"
              >
                Send QR to WhatsApp
              </button>
              <a
                href={qrSrc}
                download
                className="border border-ink/20 bg-paper px-4 py-2 text-sm text-ink"
              >
                Download QR image
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="border border-ink/20 bg-paper px-4 py-2 text-sm text-ink"
              >
                Print card
              </button>
            </div>
          </section>
        )}

        <footer className="mt-12 text-center text-[11px] uppercase tracking-[0.25em] text-gold/80">
          Omotola Weds Akinsola
        </footer>
      </article>
    </main>
  );
}
