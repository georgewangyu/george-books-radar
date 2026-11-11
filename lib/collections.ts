import { z } from "zod";

export const COLLECTION_STORAGE_KEY = "books-radar-collections-v1";
export const MAX_COLLECTION_BOOKS = 12;
export const MAX_SAVED_COLLECTIONS = 30;
const MAX_SHARE_LENGTH = 12_000;

const collectionSchema = z.object({
  version: z.literal(1),
  title: z.string().trim().min(1).max(80),
  byline: z.string().trim().max(40),
  description: z.string().trim().max(240),
  bookIds: z.array(z.string().max(120)).min(1).max(MAX_COLLECTION_BOOKS),
  theme: z.enum(["paper", "sage", "rose"]),
});
export type Collection = z.infer<typeof collectionSchema>;
export type SavedCollection = Collection & { id: string };

export function parseCollection(value: unknown, knownIds: readonly string[]): Collection | null {
  const parsed = collectionSchema.safeParse(value);
  if (!parsed.success) return null;
  const { bookIds } = parsed.data;
  if (new Set(bookIds).size !== bookIds.length || bookIds.some((id) => !knownIds.includes(id))) return null;
  return parsed.data;
}

export function collectionHash(collection: Collection): string {
  const { version, title, byline, description, bookIds, theme } = collection;
  return `#collection=${encodeURIComponent(JSON.stringify({ version, title, byline, description, bookIds, theme }))}`;
}

export function readCollectionHash(hash: string, knownIds: readonly string[]): Collection | null {
  if (!hash.startsWith("#collection=") || hash.length > MAX_SHARE_LENGTH) return null;
  try {
    return parseCollection(JSON.parse(decodeURIComponent(hash.slice(12))), knownIds);
  } catch {
    return null;
  }
}

export function readSavedCollections(raw: string | null, knownIds: readonly string[]): SavedCollection[] {
  if (raw === null) return [];
  const entries: unknown = JSON.parse(raw);
  if (!Array.isArray(entries) || entries.length > MAX_SAVED_COLLECTIONS) throw new Error("Invalid saved collections");
  const ids = new Set<string>();
  return entries.map((entry: unknown) => {
    const identity = z.object({ id: z.string().min(1).max(100) }).safeParse(entry);
    const collection = parseCollection(entry, knownIds);
    if (!identity.success || !collection || ids.has(identity.data.id)) throw new Error("Invalid saved collection");
    ids.add(identity.data.id);
    return { ...collection, id: identity.data.id };
  });
}

export function upsertCollection(existing: SavedCollection[], collection: SavedCollection): SavedCollection[] {
  if (existing.some((item) => item.id === collection.id)) {
    return existing.map((item) => item.id === collection.id ? collection : item);
  }
  if (existing.length >= MAX_SAVED_COLLECTIONS) throw new Error("Your browser has reached the 30-collection limit. Edit an existing collection instead.");
  return [collection, ...existing];
}

export const sampleCollections: Collection[] = [
  {
    version: 1,
    title: "For the beautifully curious.",
    byline: "A sample shelf",
    description: "A few doorways into bigger worlds. For making things, asking better questions, and imagining what comes next.",
    theme: "paper",
    bookIds: ["exhalation", "creativity-inc", "the-three-body-problem", "range", "tomorrow-and-tomorrow-and-tomorrow"],
  },
  {
    version: 1,
    title: "Somewhere beyond here.",
    byline: "A sample shelf",
    description: "Strange worlds. Familiar questions. Stories that make the everyday feel a little less ordinary.",
    theme: "sage",
    bookIds: ["the-three-body-problem", "all-systems-red", "exhalation", "the-hitchhikers-guide-to-the-galaxy", "neuromancer"],
  },
  {
    version: 1,
    title: "Make something that matters.",
    byline: "A sample shelf",
    description: "For the unfinished idea in your notebook, and the part of you that wants to give it a chance.",
    theme: "rose",
    bookIds: ["creativity-inc", "show-your-work", "steve-jobs", "running-lean", "range"],
  },
];
