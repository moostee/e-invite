import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { createDoorCode, createInviteToken } from "@/lib/tokens";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

type Ctx = { params: { id: string } };

export async function PATCH(request: Request, { params }: Ctx) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const admin = createAdminClient();
  const updates: Record<string, unknown> = {};

  if (body.full_name !== undefined) {
    const name = String(body.full_name).trim();
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    updates.full_name = name;
  }
  if (body.email !== undefined) {
    updates.email = body.email ? String(body.email).trim() : null;
  }
  if (body.phone !== undefined) {
    updates.phone = body.phone ? String(body.phone).trim() : null;
  }
  if (body.party_size !== undefined) {
    updates.party_size = Math.min(Math.max(Number(body.party_size) || 1, 1), 10);
  }
  if (body.notes !== undefined) {
    updates.notes = body.notes ? String(body.notes).trim() : null;
  }
  if (body.rsvp_status !== undefined) {
    const allowed = ["pending", "accepted", "declined"];
    if (!allowed.includes(body.rsvp_status)) {
      return NextResponse.json({ error: "Invalid RSVP status" }, { status: 400 });
    }
    updates.rsvp_status = body.rsvp_status;
  }
  if (body.regenerate_token) {
    updates.invite_token = createInviteToken();
    updates.door_code = createDoorCode();
    updates.checked_in_at = null;
  }
  if (body.reset_check_in) {
    updates.checked_in_at = null;
  }

  const { data: guest, error } = await admin
    .from("guests")
    .update(updates)
    .eq("id", params.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ guest });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("guests").delete().eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
