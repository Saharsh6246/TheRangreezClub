/**
 * The website shows ONE workshop. Its details come from the "Website" tab of the
 * club's Google Sheet, which the script in google-form/ keeps up to date.
 */

/** "Publish to web" CSV link of the Website tab. */
const WEBSITE_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRqPWkm0mbA0kiehoUlRrkKTi9k_GsD1PZROvaGzXAR1BC2CfEXYywa0PNm-KCKKDTZLjcbN_SR-SV4/pub?gid=913741369&single=true&output=csv";

export const INSTAGRAM_URL = "https://instagram.com/therangrezclub";

export type WorkshopStatus = "open" | "full" | "closed";

export interface Workshop {
  title: string;
  about: string;
  date: string;
  time: string;
  venue: string;
  fee: string;
  photo: string;
  status: WorkshopStatus;
  formUrl: string;
}

const CACHE_KEY = "rangrez-workshop";

/** Latest workshop from the Sheet; the last one seen if Google is unreachable; else null. */
export async function loadWorkshop(): Promise<Workshop | null> {
  try {
    const res = await fetch(WEBSITE_CSV_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Sheet answered ${res.status}`);
    const workshop = parseWorkshop(await res.text());
    if (!workshop) throw new Error("Sheet has no workshop name");
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(workshop));
    } catch {}
    return workshop;
  } catch {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    } catch {
      return null;
    }
  }
}

/** The Website tab is two columns: a key and its value. */
export function parseWorkshop(csv: string): Workshop | null {
  const values = new Map(
    parseCsv(csv).map((row) => [(row[0] ?? "").trim().toLowerCase(), (row[1] ?? "").trim()])
  );
  const get = (key: string) => values.get(key) ?? "";
  const title = get("title");
  if (!title) return null;

  const formUrl = /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(get("form"))
    ? get("form")
    : "";
  const status = get("status").toLowerCase();
  return {
    title,
    about: get("about"),
    date: get("date"),
    time: get("time"),
    venue: get("venue"),
    fee: get("fee"),
    photo: photoUrl(get("photo")),
    status: status === "full" ? "full" : status === "open" && formUrl ? "open" : "closed",
    formUrl,
  };
}

/** Google Drive share links become direct image links. "/images/…" is a picture on this site. */
function photoUrl(value: string): string {
  const id = value.match(/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?(?:.*&)?id=)([\w-]+)/)?.[1];
  if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;
  return /^(https:\/\/|\/images\/)/.test(value) ? value : "";
}

/** Small CSV reader: handles quotes, commas and line breaks inside cells. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === "," || c === "\n") {
      rows[rows.length - 1].push(cell);
      cell = "";
      if (c === "\n") rows.push([]);
    } else if (c !== "\r") cell += c;
  }
  rows[rows.length - 1].push(cell);
  return rows;
}
