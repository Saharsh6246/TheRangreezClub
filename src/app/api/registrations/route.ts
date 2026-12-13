import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getWorkshops } from "@/lib/workshops-store";
import {
  claimUtr,
  listRegistrations,
  releaseUtr,
  saveRegistration,
  type StoredRegistration,
} from "@/lib/registrations-store";
import { ALLOWED_IMAGE_TYPES, saveUploadedImage } from "@/lib/uploads";

export type { PaymentStatus, StoredRegistration } from "@/lib/registrations-store";

// 4 MB server ceiling (client-side compression shrinks typical phone photos to ~150-280 KB)
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export async function GET() {
  const registrations = await listRegistrations();
  const bookedByWorkshop: Record<string, number> = {};
  for (const reg of registrations) {
    if (reg.paymentStatus !== "rejected") {
      bookedByWorkshop[reg.workshopId] = (bookedByWorkshop[reg.workshopId] ?? 0) + reg.seats;
    }
  }

  return NextResponse.json({
    bookedByWorkshop,
    totalRegistrations: registrations.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const workshopId = String(formData.get("workshopId") ?? "").trim();
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const instagramHandle = String(formData.get("instagramHandle") ?? "").trim();
    const seatsRaw = Number(formData.get("seats") ?? 1);
    const seats = Number.isFinite(seatsRaw) ? Math.min(Math.max(Math.floor(seatsRaw), 1), 6) : 1;
    const itemMode =
      formData.get("itemMode") === "own_item" ? "own_item" : "studio_canvas";
    const ownItemDescription = String(formData.get("ownItemDescription") ?? "").trim();
    const gemPaletteId = String(formData.get("gemPaletteId") ?? "champagne-pearl").trim();
    const notes = String(formData.get("notes") ?? "").trim();
    const utrNumber = String(formData.get("utrNumber") ?? "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    const workshops = await getWorkshops();
    const workshop = workshops.find((w) => w.id === workshopId);
    if (!workshop) {
      return NextResponse.json({ error: "Selected workshop not found." }, { status: 400 });
    }

    if (!fullName || fullName.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!phone || phone.replace(/\D/g, "").length < 8) {
      return NextResponse.json(
        { error: "Please enter a valid phone / WhatsApp number." },
        { status: 400 }
      );
    }

    if (!utrNumber || !/^[A-Z0-9]{8,24}$/.test(utrNumber)) {
      return NextResponse.json(
        { error: "Please enter your valid UPI Transaction / 12-digit UTR reference." },
        { status: 400 }
      );
    }

    const fileEntry = formData.get("photo");
    if (!(fileEntry instanceof File) || fileEntry.size === 0) {
      return NextResponse.json(
        { error: "Please upload a photo of the art you want to make." },
        { status: 400 }
      );
    }
    if (!ALLOWED_IMAGE_TYPES.has(fileEntry.type)) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG, WebP, or GIF photo." },
        { status: 400 }
      );
    }
    if (fileEntry.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Uploaded photo must be smaller than 4 MB." },
        { status: 400 }
      );
    }

    const passId = `RNG-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    if (!(await claimUtr(utrNumber, passId))) {
      return NextResponse.json(
        { error: "This UTR has already been used for another registration. Please check the number." },
        { status: 409 }
      );
    }

    let photoUrl: string;
    try {
      photoUrl = await saveUploadedImage("art", fileEntry, "bedazzle");
    } catch (err) {
      await releaseUtr(utrNumber);
      throw err;
    }
    const record: StoredRegistration = {
      passId,
      createdAt: new Date().toISOString(),
      workshopId: workshop.id,
      workshopTitle: workshop.title,
      fullName,
      email,
      phone,
      instagramHandle: instagramHandle.replace(/^@/, ""),
      seats,
      itemMode,
      ownItemDescription,
      gemPaletteId,
      notes,
      photoUrl,
      totalAmountInr: workshop.priceInr * seats,
      utrNumber,
      paymentMethod: "upi",
      paymentStatus: "pending_verification",
    };

    await saveRegistration(record);

    return NextResponse.json(
      {
        ok: true,
        registration: record,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Could not save registration right now. Please try again." },
      { status: 500 }
    );
  }
}
