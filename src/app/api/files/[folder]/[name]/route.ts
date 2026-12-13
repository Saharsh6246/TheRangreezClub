import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { storage } from "@/lib/storage";

// Serves uploaded images. Workshop posters are public; customers' art photos
// are only shown to a logged-in admin.
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ folder: string; name: string }> }
) {
  const { folder, name } = await context.params;
  if ((folder !== "art" && folder !== "posters") || !/^[\w.-]+$/.test(name)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (folder === "art" && !isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const file = await storage().getFile(`files/${folder}/${name}`);
  if (!file) return NextResponse.json({ error: "Not found." }, { status: 404 });

  return new NextResponse(file.data, {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": folder === "posters" ? "public, max-age=31536000, immutable" : "private, max-age=3600",
    },
  });
}
