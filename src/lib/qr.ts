import QRCode from "qrcode";
import { inviteUrl } from "@/lib/config";

export async function generateInviteQrDataUrl(token: string) {
  return QRCode.toDataURL(inviteUrl(token), {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#1a1814", light: "#fffdf8" },
  });
}

export async function generateInviteQrPngBuffer(token: string) {
  return QRCode.toBuffer(inviteUrl(token), {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#1a1814", light: "#fffdf8" },
  });
}
