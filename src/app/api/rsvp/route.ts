import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = await request.json();
  const token = String(body.token || "").trim();
  const status = String(body.status || "").trim();
  const party_size =
    body.party_size === undefined || body.party_size === null
      ? null
      : Number(body.party_size);

  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }
  if (status !== "accepted" && status !== "declined") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("rsvp_by_token", {
    p_token: token,
    p_status: status,
    p_party_size: party_size,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const guest = Array.isArray(data) ? data[0] : data;
  if (!guest) {
    return NextResponse.json({ error: "Invite not found" }, { status: 404 });
  }

  return NextResponse.json({ guest });
}
