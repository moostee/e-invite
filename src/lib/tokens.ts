import { customAlphabet } from "nanoid";

const inviteAlphabet =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const doorAlphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const makeInviteToken = customAlphabet(inviteAlphabet, 21);
const makeDoorCode = customAlphabet(doorAlphabet, 6);

export function createInviteToken() {
  return makeInviteToken();
}

export function createDoorCode() {
  return makeDoorCode();
}

/** Extract invite token from a scanned QR payload (URL or raw token). */
export function extractTokenFromScan(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  try {
    const url = new URL(value);
    const parts = url.pathname.split("/").filter(Boolean);
    const iIdx = parts.indexOf("i");
    if (iIdx >= 0 && parts[iIdx + 1]) return parts[iIdx + 1];
    const t = url.searchParams.get("t");
    if (t) return t;
  } catch {
    // not a URL
  }

  if (/^[A-Za-z0-9_-]{10,}$/.test(value)) return value;
  return null;
}
