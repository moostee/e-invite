import { inviteUrl, qrImageUrl } from "@/lib/config";
import { formatPhoneDisplay, toWhatsAppDigits } from "@/lib/phone";

export type WhatsAppMessageKind = "invite" | "accepted_qr";

export function buildWhatsAppShare(opts: {
  guestName: string;
  coupleNames?: string;
  phone?: string | null;
  token: string;
  doorCode?: string | null;
  kind?: WhatsAppMessageKind;
  defaultCountryCode?: string;
}) {
  const couple = opts.coupleNames || "Omotola & Akinsola";
  const link = inviteUrl(opts.token);
  const qrLink = qrImageUrl(opts.token);
  const kind = opts.kind || "invite";

  const text =
    kind === "accepted_qr"
      ? [
          `${couple} — your entrance pass`,
          "",
          `Hi ${opts.guestName}, your RSVP is confirmed.`,
          "Save this chat. Show your QR at the door:",
          "",
          `Invite + QR page: ${link}`,
          `QR image: ${qrLink}`,
          opts.doorCode ? `Door code (backup): ${opts.doorCode}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      : [
          `You're invited to celebrate ${couple}!`,
          "",
          `Dear ${opts.guestName},`,
          "1) Open your personal invite and Accept / Decline",
          "2) After you Accept, your entrance QR will appear — save it for the door",
          "",
          link,
          "",
          "Tip: after accepting, tap “Send QR to WhatsApp” on the invite to keep your pass in this chat.",
        ].join("\n");

  const encoded = encodeURIComponent(text);
  const digits = toWhatsAppDigits(
    opts.phone || "",
    opts.defaultCountryCode || "234"
  );

  const url = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;

  return {
    text,
    url,
    link,
    qrLink,
    digits,
    phoneDisplay: digits ? formatPhoneDisplay(digits) : null,
    hasPhone: Boolean(digits),
    kind,
  };
}

export function openWhatsAppInvite(
  opts: Parameters<typeof buildWhatsAppShare>[0]
) {
  const share = buildWhatsAppShare(opts);
  window.open(share.url, "_blank", "noopener,noreferrer");
  return share;
}
