import { WORKSHOPS, type Workshop, type WorkshopStatus } from "@/data/workshops";

/**
 * The "Workshops" tab of the registrations Google Sheet, published as CSV
 * (File → Share → Publish to web → Workshops → CSV). The website reads it on
 * every visit, so editing the sheet updates the site within a few minutes.
 * Leave empty to use the built-in list in src/data/workshops.ts.
 */
export const WORKSHOPS_SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQbqDeim8mCuvpGwq70XMej_GOvGuRQspgxZLrdOO4seaWo5gKvo13PfsGN-jEDcFvOi9COywhpMmkA/pub?gid=125106330&single=true&output=csv";

/** Reads the published sheet. Returns null if it isn't set up or can't be read. */
export async function fetchWorkshopsFromSheet(): Promise<Workshop[] | null> {
  if (!WORKSHOPS_SHEET_CSV_URL) return null;
  try {
    const res = await fetch(WORKSHOPS_SHEET_CSV_URL, { cache: "no-store" });
    if (!res.ok) return null;
    const workshops = parseWorkshopsCsv(await res.text());
    return workshops.length > 0 ? workshops : null;
  } catch {
    return null;
  }
}

export function parseWorkshopsCsv(csv: string): Workshop[] {
  const rows = parseCsv(csv);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => headers.indexOf(name.toLowerCase());
  const idx = {
    title: col("Title"),
    subtitle: col("Subtitle"),
    status: col("Status"),
    date: col("Date"),
    time: col("Time"),
    venue: col("Venue"),
    city: col("City"),
    price: col("Price"),
    total: col("Total seats"),
    left: col("Seats left"),
    tag: col("Tag"),
    image: col("Image"),
    note: col("Note"),
    highlights: col("Highlights"),
  };
  if (idx.title < 0) return [];

  const usedIds = new Set<string>();
  const result: Workshop[] = [];

  for (const row of rows.slice(1)) {
    const get = (i: number) => (i >= 0 ? (row[i] ?? "").trim() : "");
    const title = get(idx.title);
    if (!title) continue;

    const statusRaw = get(idx.status).toLowerCase().replace(/\s+/g, "_");
    if (statusRaw === "hidden") continue;
    const status: WorkshopStatus = statusRaw === "open" ? "open" : "coming_soon";

    // Reuse the built-in entry (same title) for anything the sheet leaves blank.
    const base = WORKSHOPS.find((w) => w.title.toLowerCase() === title.toLowerCase());
    const totalSeats = toNumber(get(idx.total)) ?? base?.totalSeats ?? 20;

    let id = slugify(title) || "workshop";
    while (usedIds.has(id)) id += "-x";
    usedIds.add(id);

    const highlights = get(idx.highlights)
      .split(/\r?\n|\|/)
      .map((h) => h.trim())
      .filter(Boolean);

    result.push({
      id,
      slug: id,
      title,
      subtitle: get(idx.subtitle) || base?.subtitle || "",
      status,
      dateLabel: get(idx.date) || base?.dateLabel || "Date coming soon",
      timeLabel: get(idx.time) || base?.timeLabel || "",
      venue: get(idx.venue) || base?.venue || "",
      city: get(idx.city) || base?.city || "Hyderabad",
      priceInr: toNumber(get(idx.price)) ?? base?.priceInr ?? 0,
      totalSeats,
      seatsLeft: Math.max(0, toNumber(get(idx.left)) ?? totalSeats),
      tag: get(idx.tag) || base?.tag || (status === "open" ? "Seats Open" : "Coming Soon"),
      image: imageUrl(get(idx.image)) || base?.image || "/images/workshop-bedazzle.jpg",
      accentNote: get(idx.note) || base?.accentNote || "",
      highlights: highlights.length > 0 ? highlights : base?.highlights ?? [],
      allowsCustomItem: true,
    });
  }
  return result;
}

/** Google Drive share links → a direct image link. Other links/paths unchanged. */
function imageUrl(value: string): string {
  if (!value) return "";
  const drive =
    value.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ??
    value.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1200`;
  if (value.startsWith("/") || value.startsWith("https://")) return value;
  return "";
}

function toNumber(value: string): number | null {
  const n = Number(value.replace(/[₹,\s]/g, ""));
  return value.trim() !== "" && Number.isFinite(n) ? n : null;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/** Small CSV reader that handles quotes, commas and line breaks inside cells. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        cell += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += c;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
