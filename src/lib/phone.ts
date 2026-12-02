/** Digits-only E.164 without leading +. WhatsApp wa.me expects this. */
export function toWhatsAppDigits(
  phone: string,
  defaultCountryCode = "234"
): string | null {
  const raw = phone.trim();
  if (!raw) return null;

  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  // 00 international prefix → strip
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  const hasPlus = raw.startsWith("+");
  const cc = defaultCountryCode.replace(/\D/g, "");

  // Local number with leading 0 (e.g. 0803…) and no + → apply default country
  if (!hasPlus && digits.startsWith("0")) {
    digits = `${cc}${digits.slice(1)}`;
  } else if (!hasPlus && digits.length <= 11 && !digits.startsWith(cc)) {
    // Bare national number without country code
    digits = `${cc}${digits}`;
  }

  // WhatsApp needs country code + number, typically 10–15 digits
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}

export function formatPhoneDisplay(digits: string) {
  return `+${digits}`;
}

export const COUNTRY_CODES = [
  { code: "234", label: "Nigeria (+234)" },
  { code: "233", label: "Ghana (+233)" },
  { code: "44", label: "UK (+44)" },
  { code: "1", label: "US/Canada (+1)" },
  { code: "27", label: "South Africa (+27)" },
  { code: "225", label: "Côte d'Ivoire (+225)" },
  { code: "237", label: "Cameroon (+237)" },
  { code: "254", label: "Kenya (+254)" },
  { code: "971", label: "UAE (+971)" },
  { code: "49", label: "Germany (+49)" },
] as const;

/**
 * Build full international digits from selected country code + national number.
 */
export function composeInternationalPhone(
  countryCode: string,
  nationalNumber: string
): string | null {
  const cc = countryCode.replace(/\D/g, "");
  const national = nationalNumber.trim();
  if (!cc || !national) return null;

  // Full international pasted into the number field
  if (national.startsWith("+") || national.startsWith("00")) {
    return toWhatsAppDigits(national, cc);
  }

  let digits = national.replace(/\D/g, "");
  if (!digits) return null;

  // Drop leading 0 from national number (0803… → 803…)
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  // User already typed country code into the number field
  if (digits.startsWith(cc) && digits.length >= cc.length + 7) {
    return toWhatsAppDigits(`+${digits}`, cc);
  }

  return toWhatsAppDigits(`+${cc}${digits}`, cc);
}
