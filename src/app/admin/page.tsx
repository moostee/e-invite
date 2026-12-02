import { AdminDashboard } from "@/components/AdminDashboard";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { GuestRow } from "@/lib/types";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const admin = createAdminClient();
  const { data: guests } = await admin
    .from("guests")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: event } = await admin
    .from("events")
    .select("couple_names")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return (
    <AdminDashboard
      initialGuests={(guests as GuestRow[]) || []}
      coupleNames={event?.couple_names || "Omotola & Akinsola"}
    />
  );
}
