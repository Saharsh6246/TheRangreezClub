import { storage } from "@/lib/storage";

export interface ClubPaymentSettings {
  upiId: string;
  payeeName: string;
  supportNote: string;
}

const KEY = "settings";

const DEFAULT_SETTINGS: ClubPaymentSettings = {
  upiId: process.env.CLUB_UPI_ID || "therangrezclub@upi",
  payeeName: "The Rangrez Club",
  supportNote: "Scan with GPay, PhonePe, Paytm, or any UPI app and enter your 12-digit UTR.",
};

export async function getPaymentSettings(): Promise<ClubPaymentSettings> {
  const saved = await storage().getJSON<Partial<ClubPaymentSettings>>(KEY);
  if (saved && typeof saved.upiId === "string" && saved.upiId.trim()) {
    return {
      upiId: saved.upiId.trim(),
      payeeName: saved.payeeName?.trim() || DEFAULT_SETTINGS.payeeName,
      supportNote: saved.supportNote?.trim() || DEFAULT_SETTINGS.supportNote,
    };
  }
  return DEFAULT_SETTINGS;
}

export async function savePaymentSettings(settings: ClubPaymentSettings): Promise<void> {
  await storage().setJSON(KEY, settings);
}
