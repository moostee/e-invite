import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Omotola Weds Akinsola",
  description:
    "E-invite and entrance QR for Omotola & Akinsola — RSVP, WhatsApp share, door check-in.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
