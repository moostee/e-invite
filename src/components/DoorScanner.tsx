"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import type { CheckInResult } from "@/lib/types";
import Link from "next/link";

type Phase = "pin" | "ready";

function playTone(ok: boolean) {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = ok ? 880 : 220;
    gain.gain.value = 0.05;
    osc.start();
    osc.stop(ctx.currentTime + (ok ? 0.12 : 0.25));
  } catch {
    // audio optional
  }
}

export function DoorScanner() {
  const [phase, setPhase] = useState<Phase>("pin");
  const [pin, setPin] = useState("");
  const [doorCode, setDoorCode] = useState("");
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);
  const lastScanRef = useRef<string>("");
  const pinSession = useRef("");

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => undefined);
    };
  }, []);

  async function checkIn(payload: {
    raw?: string;
    token?: string;
    door_code?: string;
  }) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, pin: pinSession.current || pin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check-in failed");
      const row = data.result as CheckInResult;
      setResult(row);
      playTone(Boolean(row?.ok));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-in failed");
      playTone(false);
    } finally {
      setBusy(false);
    }
  }

  async function unlock(e: FormEvent) {
    e.preventDefault();
    pinSession.current = pin;
    // Validate pin with a dry probe (missing code returns 400 if auth ok via pin)
    const res = await fetch("/api/check-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (res.status === 401) {
      setError("Invalid PIN");
      return;
    }
    setPhase("ready");
    setError(null);
  }

  async function startCamera() {
    setError(null);
    setScanning(true);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("door-qr-reader");
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (busy) return;
          if (decoded === lastScanRef.current) return;
          lastScanRef.current = decoded;
          checkIn({ raw: decoded });
          setTimeout(() => {
            lastScanRef.current = "";
          }, 2500);
        },
        () => undefined
      );
    } catch (err) {
      setScanning(false);
      setError(
        err instanceof Error
          ? err.message
          : "Camera unavailable. Use door code entry."
      );
    }
  }

  async function stopCamera() {
    try {
      await scannerRef.current?.stop();
    } catch {
      // ignore
    }
    scannerRef.current = null;
    setScanning(false);
  }

  async function onManual(e: FormEvent) {
    e.preventDefault();
    await checkIn({ door_code: doorCode.trim() });
  }

  const banner =
    result == null
      ? null
      : result.ok
        ? {
            tone: "bg-allow text-paper",
            title: "Welcome",
            detail: `${result.full_name} · party of ${result.party_size}`,
          }
        : {
            tone: "bg-deny text-paper",
            title:
              result.reason === "already_checked_in"
                ? "Already checked in"
                : result.reason === "declined"
                  ? "RSVP declined"
                  : result.reason === "not_accepted"
                    ? "Not accepted yet"
                    : result.reason === "not_found"
                      ? "Not found"
                      : "Denied",
            detail: result.full_name
              ? `${result.full_name}${result.checked_in_at ? ` · ${new Date(result.checked_in_at).toLocaleTimeString()}` : ""}`
              : "Try again or use door code",
          };

  if (phase === "pin") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <Link href="/" className="text-xs uppercase tracking-[0.25em] text-gold">
          Door check-in
        </Link>
        <h1 className="font-display mt-3 text-4xl text-ink">Scanner unlock</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Enter the staff PIN (or sign in as admin). Default PIN is in your env
          as SCANNER_PIN.
        </p>
        <form onSubmit={unlock} className="mt-8 space-y-4">
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Staff PIN"
            className="w-full border border-ink/15 bg-paper px-3 py-3 text-lg tracking-widest"
            required
          />
          {error && <p className="text-sm text-deny">{error}</p>}
          <button type="submit" className="w-full bg-ink py-3 text-sm text-paper">
            Unlock scanner
          </button>
        </form>
        <Link href="/admin/login" className="mt-6 text-center text-sm text-gold">
          Or sign in as admin
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg px-4 py-8">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Entrance</p>
          <h1 className="font-display text-3xl text-ink">Door scanner</h1>
        </div>
        <Link href="/admin" className="text-sm text-ink-soft underline">
          Admin
        </Link>
      </header>

      {banner && (
        <div className={`mt-6 rounded-sm px-5 py-8 text-center ${banner.tone}`}>
          <p className="font-display text-4xl">{banner.title}</p>
          <p className="mt-2 text-sm opacity-90">{banner.detail}</p>
        </div>
      )}

      <section className="mt-6 border border-ink/10 bg-paper/80 p-4">
        <div id="door-qr-reader" className="overflow-hidden rounded-sm" />
        <div className="mt-3 flex gap-2">
          {!scanning ? (
            <button
              type="button"
              onClick={startCamera}
              className="flex-1 bg-ink py-3 text-sm text-paper"
            >
              Start camera
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="flex-1 border border-ink/20 py-3 text-sm text-ink"
            >
              Stop camera
            </button>
          )}
        </div>
      </section>

      <section className="mt-6 border border-ink/10 bg-paper/80 p-4">
        <h2 className="text-sm font-medium text-ink">Manual door code</h2>
        <form onSubmit={onManual} className="mt-3 flex gap-2">
          <input
            value={doorCode}
            onChange={(e) => setDoorCode(e.target.value.toUpperCase())}
            placeholder="e.g. AB12CD"
            className="flex-1 border border-ink/15 bg-paper px-3 py-2 font-mono tracking-widest"
          />
          <button
            type="submit"
            disabled={busy || !doorCode.trim()}
            className="bg-ink px-4 py-2 text-sm text-paper disabled:opacity-60"
          >
            Check in
          </button>
        </form>
      </section>

      {error && <p className="mt-4 text-center text-sm text-deny">{error}</p>}

      <button
        type="button"
        className="mt-8 w-full text-sm text-ink-soft underline"
        onClick={() => {
          setResult(null);
          setError(null);
        }}
      >
        Clear result
      </button>
    </main>
  );
}
