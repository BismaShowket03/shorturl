import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { LinkInput, ShortLink } from "@/types/link";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "links.json");

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, "[]", "utf8");
  }
}

async function readStore(): Promise<ShortLink[]> {
  await ensureStore();
  const file = await fs.readFile(DB_FILE, "utf8");
  return JSON.parse(file) as ShortLink[];
}

async function writeStore(payload: ShortLink[]) {
  await ensureStore();
  await fs.writeFile(DB_FILE, JSON.stringify(payload, null, 2), "utf8");
}

function normalizeUrl(rawUrl: string): string {
  let candidate = rawUrl.trim();
  if (!candidate) {
    throw new Error("URL is required.");
  }

  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  const parsed = new URL(candidate);
  if (!parsed.protocol.startsWith("http")) {
    throw new Error("Only HTTP(S) URLs are supported.");
  }
  return parsed.toString();
}

function generateSlug(length = 6) {
  const random = crypto.randomBytes(length).toString("base64url");
  return random.replace(/[^a-zA-Z0-9]/g, "").slice(0, length) || "link";
}

function validateSlug(slug: string) {
  if (!/^[a-zA-Z0-9-]{3,32}$/.test(slug)) {
    throw new Error(
      "Custom slug must be 3-32 characters using letters, numbers, or dashes.",
    );
  }
}

export async function listLinks(): Promise<ShortLink[]> {
  const links = await readStore();
  return links.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createLink(input: LinkInput): Promise<ShortLink> {
  const links = await readStore();
  const url = normalizeUrl(input.targetUrl);

  let slug =
    input.customSlug?.trim().toLowerCase() ??
    generateUniqueSlug(links, generateSlug());

  if (input.customSlug) {
    validateSlug(slug);
    if (links.some((link) => link.slug === slug)) {
      throw new Error("That custom slug is already in use.");
    }
  } else {
    slug = generateUniqueSlug(links, slug);
  }

  const entry: ShortLink = {
    id: crypto.randomUUID(),
    slug,
    targetUrl: url,
    createdAt: new Date().toISOString(),
    clicks: 0,
    lastAccessedAt: null,
  };

  links.push(entry);
  await writeStore(links);
  return entry;
}

function generateUniqueSlug(existing: ShortLink[], initial: string) {
  let candidate = initial;
  while (existing.some((link) => link.slug === candidate)) {
    candidate = generateSlug();
  }
  validateSlug(candidate);
  return candidate;
}

export async function deleteLink(id: string): Promise<boolean> {
  const links = await readStore();
  const index = links.findIndex((link) => link.id === id);
  if (index === -1) {
    return false;
  }
  links.splice(index, 1);
  await writeStore(links);
  return true;
}

export async function incrementClick(
  slug: string,
): Promise<ShortLink | null> {
  const links = await readStore();
  const match = links.find((link) => link.slug === slug);
  if (!match) {
    return null;
  }
  match.clicks += 1;
  match.lastAccessedAt = new Date().toISOString();
  await writeStore(links);
  return match;
}

