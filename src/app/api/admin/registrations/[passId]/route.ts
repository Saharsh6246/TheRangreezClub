import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { updatePaymentStatus, type PaymentStatus } from "@/lib/registrations-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ passId: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { passId } = await context.params;
    const body = await request.json();
    const nextStatus = body?.paymentStatus as PaymentStatus;

    if (
      nextStatus !== "verified" &&
      nextStatus !== "rejected" &&
      nextStatus !== "pending_verification"
    ) {
      return NextResponse.json({ error: "Invalid payment status." }, { status: 400 });
    }

    const result = await updatePaymentStatus(passId, nextStatus);
    if (result === "not_found") {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }
    if (result === "utr_taken") {
      return NextResponse.json(
        { error: "Another registration already uses this UTR, so this one can't be restored." },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: true, registration: result });
  } catch {
    return NextResponse.json(
      { error: "Could not update registration status." },
      { status: 400 }
    );
  }
}
