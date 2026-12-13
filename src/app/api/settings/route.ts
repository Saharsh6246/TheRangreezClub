import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getPaymentSettings, savePaymentSettings } from "@/lib/settings-store";

export async function GET() {
  const settings = await getPaymentSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const upiId = String(body?.upiId ?? "").trim();
    const payeeName = String(body?.payeeName ?? "The Rangrez Club").trim();
    const supportNote = String(
      body?.supportNote ??
        "Scan with GPay, PhonePe, Paytm, or any UPI app and enter your 12-digit UTR."
    ).trim();

    if (!upiId || !upiId.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid UPI ID (e.g. yourname@okaxis)." },
        { status: 400 }
      );
    }

    const updated = {
      upiId,
      payeeName: payeeName || "The Rangrez Club",
      supportNote,
    };

    await savePaymentSettings(updated);
    return NextResponse.json({ ok: true, settings: updated });
  } catch {
    return NextResponse.json({ error: "Could not save settings." }, { status: 400 });
  }
}
