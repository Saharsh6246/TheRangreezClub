/**
 * One place where the site keeps its data and uploaded photos.
 *
 * - On Netlify: Netlify Blobs (built-in, free, never pauses).
 * - On your own computer (`npm run dev`): plain files in `.data-local/`,
 *   so you can test without a Netlify account.
 *
 * Keys look like folders, e.g. "registrations/RNG-1A2B3C" or "files/art/x.jpg".
 */
import { getStore, type Store } from "@netlify/blobs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const STORE_NAME = "rangrez-club";
const LOCAL_DIR = path.join(process.cwd(), ".data-local");

export interface StoredFile {
  data: ArrayBuffer;
  contentType: string;
}

interface Backend {
  getJSON<T>(key: string): Promise<T | null>;
  /** Returns false when `onlyIfNew` is set and the key already exists. */
  setJSON(key: string, value: unknown, opts?: { onlyIfNew?: boolean }): Promise<boolean>;
  getFile(key: string): Promise<StoredFile | null>;
  setFile(key: string, data: ArrayBuffer, contentType: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
  delete(key: string): Promise<void>;
}

function blobsBackend(store: Store): Backend {
  return {
    async getJSON<T>(key: string) {
      return ((await store.get(key, { type: "json" })) ?? null) as T | null;
    },
    async setJSON(key, value, opts) {
      const res = await store.setJSON(key, value, opts?.onlyIfNew ? { onlyIfNew: true } : {});
      return res.modified;
    },
    async getFile(key) {
      const res = await store.getWithMetadata(key, { type: "arrayBuffer" });
      if (!res) return null;
      const contentType =
        typeof res.metadata?.contentType === "string"
          ? res.metadata.contentType
          : "application/octet-stream";
      return { data: res.data, contentType };
    },
    async setFile(key, data, contentType) {
      await store.set(key, data, { metadata: { contentType } });
    },
    async list(prefix) {
      const { blobs } = await store.list({ prefix });
      return blobs.map((b) => b.key);
    },
    async delete(key) {
      await store.delete(key);
    },
  };
}

function localPath(key: string): string {
  const safe = key
    .split("/")
    .filter((part) => part && part !== "." && part !== "..")
    .join(path.sep);
  return path.join(LOCAL_DIR, safe);
}

const localBackend: Backend = {
  async getJSON<T>(key: string) {
    try {
      return JSON.parse(await readFile(localPath(key) + ".json", "utf8")) as T;
    } catch {
      return null;
    }
  },
  async setJSON(key, value, opts) {
    const file = localPath(key) + ".json";
    await mkdir(path.dirname(file), { recursive: true });
    try {
      await writeFile(file, JSON.stringify(value, null, 2), {
        encoding: "utf8",
        flag: opts?.onlyIfNew ? "wx" : "w",
      });
      return true;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "EEXIST") return false;
      throw err;
    }
  },
  async getFile(key) {
    try {
      const buf = await readFile(localPath(key));
      const meta = JSON.parse(await readFile(localPath(key) + ".meta", "utf8"));
      return {
        data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
        contentType: meta.contentType,
      };
    } catch {
      return null;
    }
  },
  async setFile(key, data, contentType) {
    const file = localPath(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, Buffer.from(data));
    await writeFile(file + ".meta", JSON.stringify({ contentType }), "utf8");
  },
  async list(prefix) {
    const dir = localPath(prefix);
    try {
      const names = await readdir(dir);
      return names
        .filter((n) => n.endsWith(".json"))
        .map((n) => `${prefix.replace(/\/$/, "")}/${n.slice(0, -5)}`);
    } catch {
      return [];
    }
  },
  async delete(key) {
    await rm(localPath(key) + ".json", { force: true });
    await rm(localPath(key), { force: true });
    await rm(localPath(key) + ".meta", { force: true });
  },
};

let cached: Backend | null = null;

export function storage(): Backend {
  if (cached) return cached;
  try {
    cached = blobsBackend(getStore({ name: STORE_NAME, consistency: "strong" }));
  } catch {
    // Not running on Netlify (no Blobs environment): use local files.
    cached = localBackend;
  }
  return cached;
}
