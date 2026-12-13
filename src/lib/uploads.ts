import crypto from "node:crypto";
import { storage } from "@/lib/storage";

export const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** "art" = customers' art photos (admin only). "posters" = workshop posters (public). */
export type UploadFolder = "art" | "posters";

/** Saves an uploaded image and returns the URL the site serves it from. */
export async function saveUploadedImage(folder: UploadFolder, file: File, namePrefix: string) {
  const sub = file.type.split("/")[1];
  const ext = sub === "jpeg" ? "jpg" : sub;
  const name = `${namePrefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  await storage().setFile(`files/${folder}/${name}`, await file.arrayBuffer(), file.type);
  return `/api/files/${folder}/${name}`;
}
