import { Suspense } from "react";

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Suspense fallback={<main className="p-10 text-sm">Loading…</main>}>{children}</Suspense>;
}
