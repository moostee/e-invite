import { inviteUrl } from "@/lib/config";

export function buildWhatsAppShare(opts: {
  guestName: string;
  coupleNames?: string;
  phone?: string | null;
  token: string;
}) {
  const couple = opts.coupleNames || "Omotola & Akinsola";
  const link = inviteUrl(opts.token);
  const text = [
    `You're invited to celebrate ${couple}!`,
    "",
    `Dear ${opts.guestName},`,
    "Please open your personal e-invite to RSVP and save your entrance QR:",
    link,
  ].join("\n");

  const encoded = encodeURIComponent(text);
  const digits = (opts.phone || "").replace(/\D/g, "");
  const base = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;

  return { text, url: base, link };
}
