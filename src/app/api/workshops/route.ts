import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { isAdminRequest } from "@/lib/admin-auth";
import { getWorkshops, saveWorkshops, slugifyWorkshopTitle } from "@/lib/workshops-store";
import type { Workshop, WorkshopStatus } from "@/data/workshops";
import { ALLOWED_IMAGE_TYPES, saveUploadedImage } from "@/lib/uploads";

// Netlify accepts requests up to 6 MB; the admin page compresses posters well below this.
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function GET() {
  const workshops = await getWorkshops();
  return NextResponse.json({ workshops });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const formData = await request.formData();

    const title = String(formData.get("title") ?? "").trim();
    const subtitle = String(formData.get("subtitle") ?? "").trim();
    const statusRaw = String(formData.get("status") ?? "open").trim();
    const status: WorkshopStatus = statusRaw === "coming_soon" ? "coming_soon" : "open";
    const dateLabel = String(formData.get("dateLabel") ?? "").trim();
    const timeLabel = String(formData.get("timeLabel") ?? "").trim();
    const venue = String(formData.get("venue") ?? "").trim();
    const city = String(formData.get("city") ?? "Hyderabad").trim();
    const priceInr = Math.max(0, Math.round(Number(formData.get("priceInr") ?? 1299)));
    const totalSeats = Math.max(1, Math.min(200, Math.round(Number(formData.get("totalSeats") ?? 20))));
    const tag = String(formData.get("tag") ?? "").trim() || (status === "open" ? "Seats Open" : "Coming Soon");
    const accentNote =
      String(formData.get("accentNote") ?? "").trim() ||
      "Customisations available — upload a photo of what you want to create!";
    const highlightsRaw = String(formData.get("highlights") ?? "").trim();
    const allowsCustomItem = formData.get("allowsCustomItem") !== "false";
    const presetImage = String(formData.get("presetImage") ?? "/images/workshop-bedazzle.jpg").trim();

    if (!title || title.length < 3) {
      return NextResponse.json({ error: "Workshop title is required." }, { status: 400 });
    }
    if (!dateLabel || !venue) {
      return NextResponse.json(
        { error: "Date and venue are required." },
        { status: 400 }
      );
    }

    let image = presetImage.startsWith("/") ? presetImage : "/images/workshop-bedazzle.jpg";
    const fileEntry = formData.get("poster");
    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      if (!ALLOWED_IMAGE_TYPES.has(fileEntry.type)) {
        return NextResponse.json(
          { error: "Poster image must be JPG, PNG, WebP, or GIF." },
          { status: 400 }
        );
      }
      if (fileEntry.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Poster image must be smaller than 5 MB." },
          { status: 400 }
        );
      }

      image = await saveUploadedImage("posters", fileEntry, "workshop");
    }

    const highlights = highlightsRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const slug = slugifyWorkshopTitle(title) || "rangrez-workshop";
    const id = `${slug}-${crypto.randomBytes(2).toString("hex")}`;

    const newWorkshop: Workshop = {
      id,
      slug,
      title,
      subtitle: subtitle || "A tactile Rangrez Club creative workshop",
      status,
      dateLabel,
      timeLabel: timeLabel || "3:00 PM – 6:00 PM",
      venue,
      city: city || "Hyderabad",
      priceInr,
      totalSeats,
      seatsLeft: totalSeats,
      tag,
      image,
      accentNote,
      highlights:
        highlights.length > 0
          ? highlights
          : [
              "All art & bedazzling supplies included",
              "Guided step-by-step creative session",
              "Customisation tips & take-home piece",
            ],
      allowsCustomItem,
    };

    const existing = await getWorkshops();
    const updated = [...existing, newWorkshop];
    await saveWorkshops(updated);

    return NextResponse.json({ ok: true, workshop: newWorkshop }, { status: 201 });
  } catch (err) {
    console.error("Create workshop error:", err);
    return NextResponse.json(
      { error: "Could not create workshop right now." },
      { status: 500 }
    );
  }
}
