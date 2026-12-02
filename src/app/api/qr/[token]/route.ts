import { NextResponse } from "next/server";
import { generateInviteQrPngBuffer } from "@/lib/qr";
import { createAdminClient } from "@/lib/supabase/admin";

type Ctx = { params: { token: string } };

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: Ctx) {
  const token = params.token;
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("get_guest_by_token", {
      p_token: token,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const guest = Array.isArray(data) ? data[0] : data;
    if (!guest) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const png = await generateInviteQrPngBuffer(token);
    const safeName = String(guest.full_name || "guest")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();
    const filename = `invite-${safeName || "guest"}.png`;

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "QR failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
