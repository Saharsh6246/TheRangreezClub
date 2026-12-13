import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getWorkshops, saveWorkshops } from "@/lib/workshops-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const workshops = await getWorkshops();
    const idx = workshops.findIndex((w) => w.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: "Workshop not found." }, { status: 404 });
    }

    const current = workshops[idx];
    const nextStatus =
      body.status === "open" || body.status === "coming_soon"
        ? body.status
        : current.status;

    const updated = {
      ...current,
      status: nextStatus,
      tag: typeof body.tag === "string" ? body.tag.trim() || current.tag : current.tag,
      seatsLeft:
        typeof body.seatsLeft === "number" && Number.isFinite(body.seatsLeft)
          ? Math.max(0, Math.min(current.totalSeats, Math.round(body.seatsLeft)))
          : current.seatsLeft,
      priceInr:
        typeof body.priceInr === "number" && Number.isFinite(body.priceInr)
          ? Math.max(0, Math.round(body.priceInr))
          : current.priceInr,
    };

    workshops[idx] = updated;
    await saveWorkshops(workshops);

    return NextResponse.json({ ok: true, workshop: updated });
  } catch {
    return NextResponse.json({ error: "Could not update workshop." }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const workshops = await getWorkshops();
  const filtered = workshops.filter((w) => w.id !== id);

  if (filtered.length === workshops.length) {
    return NextResponse.json({ error: "Workshop not found." }, { status: 404 });
  }

  await saveWorkshops(filtered);
  return NextResponse.json({ ok: true });
}
