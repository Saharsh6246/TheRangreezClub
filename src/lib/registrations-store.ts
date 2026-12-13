import { storage } from "@/lib/storage";

export type PaymentStatus = "pending_verification" | "verified" | "rejected";

export interface StoredRegistration {
  passId: string;
  createdAt: string;
  workshopId: string;
  workshopTitle: string;
  fullName: string;
  email: string;
  phone: string;
  instagramHandle: string;
  seats: number;
  itemMode: "studio_canvas" | "own_item";
  ownItemDescription: string;
  gemPaletteId: string;
  notes: string;
  photoUrl: string | null;
  totalAmountInr: number;
  utrNumber: string;
  paymentMethod: "upi";
  paymentStatus: PaymentStatus;
}

const regKey = (passId: string) => `registrations/${passId}`;
// One small "lock" entry per UTR, so the same payment can't book two passes.
const utrKey = (utr: string) => `utr/${utr}`;

/** All registrations, oldest first. */
export async function listRegistrations(): Promise<StoredRegistration[]> {
  const db = storage();
  const keys = await db.list("registrations/");
  const all = await Promise.all(keys.map((k) => db.getJSON<StoredRegistration>(k)));
  return all
    .filter((r): r is StoredRegistration => r !== null)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Claims the UTR for this pass. Returns false if another pass already uses it. */
export async function claimUtr(utr: string, passId: string): Promise<boolean> {
  return storage().setJSON(utrKey(utr), { passId }, { onlyIfNew: true });
}

export async function releaseUtr(utr: string): Promise<void> {
  await storage().delete(utrKey(utr));
}

export async function saveRegistration(record: StoredRegistration): Promise<void> {
  await storage().setJSON(regKey(record.passId), record);
}

export async function updatePaymentStatus(
  passId: string,
  nextStatus: PaymentStatus
): Promise<StoredRegistration | "not_found" | "utr_taken"> {
  const db = storage();
  const current = await db.getJSON<StoredRegistration>(regKey(passId));
  if (!current) return "not_found";

  const wasRejected = current.paymentStatus === "rejected";
  const nowRejected = nextStatus === "rejected";
  if (!wasRejected && nowRejected) {
    // A rejected UTR may be entered again (e.g. the guest typed it wrong).
    await releaseUtr(current.utrNumber);
  } else if (wasRejected && !nowRejected) {
    if (!(await claimUtr(current.utrNumber, passId))) return "utr_taken";
  }

  const updated = { ...current, paymentStatus: nextStatus };
  await db.setJSON(regKey(passId), updated);
  return updated;
}
