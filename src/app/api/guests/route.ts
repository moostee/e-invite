import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createDoorCode, createInviteToken } from "@/lib/tokens";

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: guests, error } = await supabase
    .from("guests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ guests: guests ?? [] });
}

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const full_name = String(body.full_name || "").trim();
  if (!full_name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (eventError || !event) {
    return NextResponse.json(
      {
        error:
          eventError?.message ||
          "No event found. Run supabase/migrations/001_init.sql then 002_fix_permissions.sql.",
      },
      { status: 500 }
    );
  }

  const party_size = Math.min(Math.max(Number(body.party_size) || 1, 1), 10);

  const { data: guest, error } = await supabase
    .from("guests")
    .insert({
      event_id: event.id,
      full_name,
      email: body.email ? String(body.email).trim() : null,
      phone: body.phone ? String(body.phone).trim() : null,
      party_size,
      invite_token: createInviteToken(),
      door_code: createDoorCode(),
      notes: body.notes ? String(body.notes).trim() : null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ guest }, { status: 201 });
}
