# Couple day-of runbook — Omotola Weds Akinsola

## Before the wedding

1. Sign in at `/admin` with the couple account.
2. Add each guest (name + WhatsApp number when possible).
3. For each guest tap **WhatsApp** (or **Copy link**) and send the personal invite.
4. Elders without phones: open their invite → **Print card**, or **Download QR** and print a sheet.
5. Confirm venue staff know the scanner PIN (`SCANNER_PIN` in env).

## At the entrance

1. Open `/scan` on a charged phone with mobile data / venue Wi‑Fi.
2. Enter staff PIN → **Start camera**.
3. Scan the guest’s phone QR or printed QR.
4. Green **Welcome** = allow entry. Red = stop and read the reason.
5. If the camera fails, type the 6-character **door code** from the card.

## During the event

- Keep `/admin` open on a second device for live counts (Accepted / Checked in / Remaining).
- Do not regenerate invite links mid-event unless a guest’s QR was compromised.

## After

- Export learnings: % WhatsApp vs print, average door time, any false denies.
- Those metrics decide whether to productize the MVP.
