import { InviteClient } from "@/components/InviteClient";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventRow, GuestRow } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Props = { params: { token: string } };

export default async function InvitePage({ params }: Props) {
  let guest: GuestRow | null = null;
  let event: EventRow | null = null;
  let loadError: string | null = null;

  try {
    const admin = createAdminClient();
    const { data: guestData, error: guestError } = await admin.rpc(
      "get_guest_by_token",
      { p_token: params.token }
    );
    if (guestError) throw new Error(guestError.message);
    guest = (Array.isArray(guestData) ? guestData[0] : guestData) as GuestRow | null;

    if (guest) {
      const { data: eventData, error: eventError } = await admin.rpc(
        "get_event_for_token",
        { p_token: params.token }
      );
      if (eventError) throw new Error(eventError.message);
      event = (Array.isArray(eventData) ? eventData[0] : eventData) as EventRow | null;
    }
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Unable to load invite";
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Invite unavailable</h1>
        <p className="mt-3 text-sm text-ink-soft">{loadError}</p>
        <p className="mt-6 text-xs text-ink-soft">
          If you are setting up the project, add Supabase env vars and run the
          migration. See DEPLOY.md.
        </p>
        <Link href="/" className="mt-8 inline-block text-sm text-gold underline">
          Home
        </Link>
      </main>
    );
  }

  if (!guest) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Invite not found</h1>
        <p className="mt-3 text-sm text-ink-soft">
          This link may be invalid or expired. Please ask the couple for a new
          invite.
        </p>
      </main>
    );
  }

  return (
    <InviteClient token={params.token} initialGuest={guest} event={event} />
  );
}
