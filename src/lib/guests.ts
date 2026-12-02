import type { GuestRow, GuestStats, RsvpStatus } from "@/lib/types";

export function computeStats(guests: GuestRow[]): GuestStats {
  const invited = guests.length;
  const accepted = guests.filter((g) => g.rsvp_status === "accepted").length;
  const declined = guests.filter((g) => g.rsvp_status === "declined").length;
  const pending = guests.filter((g) => g.rsvp_status === "pending").length;
  const checkedIn = guests.filter((g) => g.checked_in_at).length;
  return {
    invited,
    accepted,
    declined,
    pending,
    checkedIn,
    remaining: Math.max(accepted - checkedIn, 0),
  };
}

export function rsvpLabel(status: RsvpStatus) {
  switch (status) {
    case "accepted":
      return "Accepted";
    case "declined":
      return "Declined";
    default:
      return "Pending";
  }
}
