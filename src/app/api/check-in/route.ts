import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { extractTokenFromScan } from "@/lib/tokens";

export async function POST(request: Request) {
  const body = await request.json();
  const pin = String(body.pin || "");
  const expectedPin = process.env.SCANNER_PIN || "2468";

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pinOk = pin && pin === expectedPin;
  if (!user && !pinOk) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let token: string | null = body.token ? String(body.token).trim() : null;
  const doorCode = body.door_code ? String(body.door_code).trim() : null;
  const raw = body.raw ? String(body.raw) : null;

  if (!token && raw) {
    token = extractTokenFromScan(raw);
  }

  if (!token && !doorCode) {
    return NextResponse.json(
      { error: "Provide a QR scan or door code" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("check_in_guest", {
    p_token: token,
    p_door_code: doorCode,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const row = Array.isArray(data) ? data[0] : data;
  return NextResponse.json({ result: row });
}
