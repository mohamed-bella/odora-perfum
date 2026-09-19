import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { unstable_noStore as noStore } from "next/cache";

import { db } from "@/lib/db/client";

export type StoreCategory = {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  sortOrder: number;
  active: boolean;
  _count?: { products: number };
};

// ─── Demo / in-memory categories ─────────────────────────────────────────────

const globalData = globalThis as unknown as {
  __odoraCategories?: StoreCategory[];
};

export const demoCategories: StoreCategory[] = [
  { id: "cat-men", slug: "men", name: "Men", image: null, sortOrder: 0, active: true },
  { id: "cat-women", slug: "women", name: "Women", image: null, sortOrder: 1, active: true },
  { id: "cat-arabic", slug: "arabic", name: "Arabic", image: null, sortOrder: 2, active: true },
  { id: "cat-unisex", slug: "unisex", name: "Unisex", image: null, sortOrder: 3, active: true },
  { id: "cat-gifts", slug: "gift-sets", name: "Gift Sets", image: null, sortOrder: 4, active: true },
  { id: "cat-edp", slug: "eau-de-parfum", name: "Eau de Parfum", image: null, sortOrder: 5, active: true },
  { id: "cat-extrait", slug: "extrait-de-parfum", name: "Extrait de Parfum", image: null, sortOrder: 6, active: true },
];

function getPreviewFilePath() {
  return resolve(process.cwd(), "data", "preview-categories.json");
}

export function getPreviewCategories(): StoreCategory[] {
  if (globalData.__odoraCategories && globalData.__odoraCategories.length > 0) {
    return globalData.__odoraCategories;
  }
  const filePath = getPreviewFilePath();
  try {
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalData.__odoraCategories = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to read preview categories file", err);
  }
  globalData.__odoraCategories = [...demoCategories];
  savePreviewCategories(globalData.__odoraCategories);
  return globalData.__odoraCategories;
}

export function savePreviewCategories(categories: StoreCategory[]): void {
  globalData.__odoraCategories = categories;
  const filePath = getPreviewFilePath();
  try {
    const dir = resolve(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(filePath, JSON.stringify(categories, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write preview categories file", err);
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function getCategories(options?: { includeInactive?: boolean }): Promise<StoreCategory[]> {
  noStore();

  if (process.env.USE_DEMO_DATA === "true") {
    const list = getPreviewCategories();
    return options?.includeInactive ? list : list.filter((c) => c.active);
  }

  try {
    const rows = await db.category.findMany({
      where: options?.includeInactive ? undefined : { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      image: r.image,
      sortOrder: r.sortOrder,
      active: r.active,
      _count: { products: r._count.products },
    }));
  } catch (err) {
    console.error("Category query failed, using demo categories", err);
    return getPreviewCategories();
  }
}

export async function getCategoryById(id: string): Promise<StoreCategory | null> {
  if (process.env.USE_DEMO_DATA === "true") {
    return getPreviewCategories().find((c) => c.id === id) ?? null;
  }
  try {
    const row = await db.category.findUnique({ where: { id } });
    return row
      ? { id: row.id, slug: row.slug, name: row.name, image: row.image, sortOrder: row.sortOrder, active: row.active }
      : null;
  } catch {
    return null;
  }
}

// ─── Demo CRUD helpers ────────────────────────────────────────────────────────

export function upsertPreviewCategory(cat: StoreCategory): void {
  const list = getPreviewCategories();
  const idx = list.findIndex((c) => c.id === cat.id || c.slug === cat.slug);
  if (idx >= 0) {
    list[idx] = cat;
  } else {
    list.push(cat);
  }
  savePreviewCategories(list);
}

export function deletePreviewCategory(id: string): boolean {
  const list = getPreviewCategories();
  const filtered = list.filter((c) => c.id !== id);
  if (filtered.length !== list.length) {
    savePreviewCategories(filtered);
    return true;
  }
  return false;
}
