"use client";

import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { inviteUrl } from "@/lib/config";
import { computeStats, rsvpLabel } from "@/lib/guests";
import { buildWhatsAppShare } from "@/lib/whatsapp";
import type { GuestRow } from "@/lib/types";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Props = { initialGuests: GuestRow[]; coupleNames: string };

export function AdminDashboard({ initialGuests, coupleNames }: Props) {
  const router = useRouter();
  const [guests, setGuests] = useState(initialGuests);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const stats = useMemo(() => computeStats(guests), [guests]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.full_name.toLowerCase().includes(q) ||
        (g.phone || "").includes(q) ||
        (g.email || "").toLowerCase().includes(q) ||
        g.door_code.toLowerCase().includes(q)
    );
  }, [guests, query]);

  async function refresh() {
    const res = await fetch("/api/guests");
    const data = await res.json();
    if (res.ok) setGuests(data.guests || []);
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone: phone || null,
          email: email || null,
          party_size: partySize,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create guest");
      setGuests((prev) => [data.guest, ...prev]);
      setFullName("");
      setPhone("");
      setEmail("");
      setPartySize(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  async function removeGuest(id: string) {
    if (!confirm("Delete this guest?")) return;
    const res = await fetch(`/api/guests/${id}`, { method: "DELETE" });
    if (res.ok) setGuests((prev) => prev.filter((g) => g.id !== id));
  }

  async function regenerate(id: string) {
    if (!confirm("Regenerate invite link and door code?")) return;
    const res = await fetch(`/api/guests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerate_token: true }),
    });
    const data = await res.json();
    if (res.ok) {
      setGuests((prev) => prev.map((g) => (g.id === id ? data.guest : g)));
    }
  }

  async function copyLink(guest: GuestRow) {
    const url = inviteUrl(guest.invite_token);
    await navigator.clipboard.writeText(url);
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function whatsapp(guest: GuestRow) {
    const share = buildWhatsAppShare({
      guestName: guest.full_name,
      coupleNames,
      phone: guest.phone,
      token: guest.invite_token,
    });
    window.open(share.url, "_blank", "noopener,noreferrer");
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">
            Couple admin
          </p>
          <h1 className="font-display mt-2 text-4xl text-ink">Guest list</h1>
          <p className="mt-1 text-sm text-ink-soft">Omotola Weds Akinsola</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/scan"
            className="border border-ink/15 bg-paper px-4 py-2 text-sm text-ink"
          >
            Door scanner
          </Link>
          <button
            type="button"
            onClick={() => refresh()}
            className="border border-ink/15 bg-paper px-4 py-2 text-sm text-ink"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={signOut}
            className="bg-ink px-4 py-2 text-sm text-paper"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-6">
        {[
          ["Invited", stats.invited],
          ["Accepted", stats.accepted],
          ["Declined", stats.declined],
          ["Pending", stats.pending],
          ["Checked in", stats.checkedIn],
          ["Remaining", stats.remaining],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border border-ink/10 bg-paper/80 px-4 py-3"
          >
            <p className="text-[11px] uppercase tracking-wider text-ink-soft">
              {label}
            </p>
            <p className="font-display mt-1 text-3xl text-ink">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 border border-ink/10 bg-paper/80 p-5 md:p-6">
        <h2 className="font-display text-2xl text-ink">Add guest</h2>
        <form
          onSubmit={onCreate}
          className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-5"
        >
          <input
            required
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="border border-ink/15 bg-paper px-3 py-2 text-sm lg:col-span-2"
          />
          <input
            placeholder="Phone (WhatsApp)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="border border-ink/15 bg-paper px-3 py-2 text-sm"
          />
          <input
            placeholder="Email (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-ink/15 bg-paper px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={10}
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className="w-20 border border-ink/15 bg-paper px-3 py-2 text-sm"
              title="Party size"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex-1 bg-ink px-4 py-2 text-sm text-paper disabled:opacity-60"
            >
              {busy ? "Adding…" : "Add"}
            </button>
          </div>
        </form>
        {error && <p className="mt-3 text-sm text-deny">{error}</p>}
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-ink">Guests</h2>
          <input
            placeholder="Search name, phone, door code…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full max-w-sm border border-ink/15 bg-paper px-3 py-2 text-sm md:w-72"
          />
        </div>

        <div className="mt-4 overflow-x-auto border border-ink/10 bg-paper/80">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-ink/10 text-[11px] uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="px-3 py-3">Name</th>
                <th className="px-3 py-3">RSVP</th>
                <th className="px-3 py-3">Party</th>
                <th className="px-3 py-3">Door</th>
                <th className="px-3 py-3">Check-in</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((guest) => (
                <tr key={guest.id} className="border-b border-ink/5 align-top">
                  <td className="px-3 py-3">
                    <div className="font-medium text-ink">{guest.full_name}</div>
                    <div className="text-xs text-ink-soft">
                      {[guest.phone, guest.email].filter(Boolean).join(" · ") ||
                        "—"}
                    </div>
                  </td>
                  <td className="px-3 py-3">{rsvpLabel(guest.rsvp_status)}</td>
                  <td className="px-3 py-3">{guest.party_size}</td>
                  <td className="px-3 py-3 font-mono text-xs tracking-wider">
                    {guest.door_code}
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-soft">
                    {guest.checked_in_at
                      ? new Date(guest.checked_in_at).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyLink(guest)}
                        className="border border-ink/15 px-2 py-1 text-xs"
                      >
                        {copiedId === guest.id ? "Copied" : "Copy link"}
                      </button>
                      <button
                        type="button"
                        onClick={() => whatsapp(guest)}
                        className="border border-ink/15 px-2 py-1 text-xs"
                      >
                        WhatsApp
                      </button>
                      <a
                        href={`/api/qr/${guest.invite_token}`}
                        className="border border-ink/15 px-2 py-1 text-xs"
                        download
                      >
                        QR
                      </a>
                      <a
                        href={`/i/${guest.invite_token}`}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-ink/15 px-2 py-1 text-xs"
                      >
                        Open
                      </a>
                      <button
                        type="button"
                        onClick={() => window.open(`/i/${guest.invite_token}`, "_blank")}
                        className="border border-ink/15 px-2 py-1 text-xs"
                      >
                        Print
                      </button>
                      <button
                        type="button"
                        onClick={() => regenerate(guest.id)}
                        className="border border-ink/15 px-2 py-1 text-xs"
                      >
                        Regen
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGuest(guest.id)}
                        className="border border-deny/30 px-2 py-1 text-xs text-deny"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-10 text-center text-sm text-ink-soft"
                  >
                    No guests yet. Add your first invite above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
