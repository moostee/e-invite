import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

type Ctx = { params: { token: string } };

export async function GET(_request: Request, { params }: Ctx) {
  const admin = createAdminClient();

  const { data: guestData, error: guestError } = await admin.rpc(
    "get_guest_by_token",
    { p_token: params.token }
  );
  if (guestError) {
    return NextResponse.json({ error: guestError.message }, { status: 500 });
  }
  const guest = Array.isArray(guestData) ? guestData[0] : guestData;
  if (!guest) {
    return NextResponse.json({ error: "Invite not found" }, { status: 404 });
  }

  const { data: eventData, error: eventError } = await admin.rpc(
    "get_event_for_token",
    { p_token: params.token }
  );
  if (eventError) {
    return NextResponse.json({ error: eventError.message }, { status: 500 });
  }
  const event = Array.isArray(eventData) ? eventData[0] : eventData;

  return NextResponse.json({ guest, event });
}
