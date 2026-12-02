export type RsvpStatus = "pending" | "accepted" | "declined";

export type EventRow = {
  id: string;
  name: string;
  couple_names: string;
  event_date: string | null;
  venue_name: string | null;
  venue_address: string | null;
  dress_code: string | null;
  created_at: string;
};

export type GuestRow = {
  id: string;
  event_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  party_size: number;
  rsvp_status: RsvpStatus;
  invite_token: string;
  door_code: string;
  checked_in_at: string | null;
  qr_storage_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CheckInResult = {
  ok: boolean;
  reason: string;
  guest_id: string | null;
  full_name: string | null;
  party_size: number | null;
  rsvp_status: RsvpStatus | null;
  checked_in_at: string | null;
};

export type GuestStats = {
  invited: number;
  accepted: number;
  declined: number;
  pending: number;
  checkedIn: number;
  remaining: number;
};
