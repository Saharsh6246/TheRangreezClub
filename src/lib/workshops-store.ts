import { WORKSHOPS, type Workshop } from "@/data/workshops";
import { storage } from "@/lib/storage";

const KEY = "workshops";

export async function getWorkshops(): Promise<Workshop[]> {
  const saved = await storage().getJSON<Workshop[]>(KEY);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  // First run: start from the built-in workshops.
  await saveWorkshops(WORKSHOPS);
  return WORKSHOPS;
}

export async function saveWorkshops(workshops: Workshop[]): Promise<void> {
  await storage().setJSON(KEY, workshops);
}

export function slugifyWorkshopTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}
