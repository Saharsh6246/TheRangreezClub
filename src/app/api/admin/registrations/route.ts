import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { listRegistrations } from "@/lib/registrations-store";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const list = await listRegistrations();
  return NextResponse.json({ registrations: list.reverse() });
}
