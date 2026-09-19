import { unstable_noStore as noStore } from "next/cache";
import { cache } from "react";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { db } from "@/lib/db/client";
import { getPreviewCategories } from "@/lib/db/categories";

const generatedBottle = "/images/odora-bottle-real.png";

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  image: string;
  images: string[];
  categoryId: string | null;
  categoryName: string | null; // denormalised for display
  size: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  featured: boolean;
  active: boolean;
};

// ─── Demo data ────────────────────────────────────────────────────────────────

export const demoProducts: StoreProduct[] = [
  {
    id: "demo-velours",
    slug: "velours-noir",
    name: "Velours Noir",
    subtitle: "Amber · Woods · Midnight",
    description: "<p>A dark, enveloping composition where saffron and black rose settle into warm oud and smoked vanilla.</p>",
    price: 1290,
    compareAtPrice: null,
    stock: 12,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-extrait",
    categoryName: "Extrait de Parfum",
    size: "100 ml",
    topNotes: ["Saffron", "Pink pepper"],
    heartNotes: ["Black rose", "Incense"],
    baseNotes: ["Oud", "Smoked vanilla"],
    featured: true,
    active: true,
  },
  {
    id: "demo-santal",
    slug: "santal-dore",
    name: "Santal Doré",
    subtitle: "Sandalwood · Iris · Skin",
    description: "<p>Creamy sandalwood and luminous iris, softened with musk for an intimate, quietly magnetic trail.</p>",
    price: 1150,
    compareAtPrice: null,
    stock: 7,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-edp",
    categoryName: "Eau de Parfum",
    size: "100 ml",
    topNotes: ["Bergamot", "Cardamom"],
    heartNotes: ["Iris", "Violet leaf"],
    baseNotes: ["Sandalwood", "White musk"],
    featured: true,
    active: true,
  },
  {
    id: "demo-neroli",
    slug: "neroli-serein",
    name: "Néroli Serein",
    subtitle: "Citrus · Blossom · Light",
    description: "<p>Sunlit neroli, petitgrain and orange blossom carried by clean cedar and mineral musk.</p>",
    price: 980,
    compareAtPrice: null,
    stock: 18,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-edp",
    categoryName: "Eau de Parfum",
    size: "75 ml",
    topNotes: ["Neroli", "Petitgrain"],
    heartNotes: ["Orange blossom", "Jasmine"],
    baseNotes: ["Cedar", "Mineral musk"],
    featured: true,
    active: true,
  },
  {
    id: "demo-ambre",
    slug: "ambre-silencieux",
    name: "Ambre Silencieux",
    subtitle: "Resin · Tobacco · Gold",
    description: "<p>A restrained amber with tobacco leaf, benzoin and a dry whisper of cacao.</p>",
    price: 1390,
    compareAtPrice: 1490,
    stock: 4,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-extrait",
    categoryName: "Extrait de Parfum",
    size: "100 ml",
    topNotes: ["Cinnamon", "Elemi"],
    heartNotes: ["Tobacco leaf", "Cacao"],
    baseNotes: ["Amber", "Benzoin"],
    featured: false,
    active: true,
  },
  {
    id: "demo-rose",
    slug: "rose-lumiere",
    name: "Rose Lumière",
    subtitle: "Rose · Peony · Cashmere",
    description: "<p>A bright rose composition softened by peony petals and a smooth cashmere musk trail.</p>",
    price: 1090,
    compareAtPrice: null,
    stock: 15,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-women",
    categoryName: "Women",
    size: "100 ml",
    topNotes: ["Pink pepper", "Pear"],
    heartNotes: ["Rose", "Peony"],
    baseNotes: ["Cashmere musk", "Amber"],
    featured: true,
    active: true,
  },
  {
    id: "demo-oud",
    slug: "oud-majeste",
    name: "Oud Majesté",
    subtitle: "Oud · Saffron · Leather",
    description: "<p>Precious oud and saffron wrapped in polished leather for an opulent evening signature.</p>",
    price: 1490,
    compareAtPrice: 1590,
    stock: 6,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-arabic",
    categoryName: "Arabic",
    size: "100 ml",
    topNotes: ["Saffron", "Nutmeg"],
    heartNotes: ["Oud", "Rosewood"],
    baseNotes: ["Leather", "Amber"],
    featured: true,
    active: true,
  },
  {
    id: "demo-citrus",
    slug: "citrus-atelier",
    name: "Citrus Atelier",
    subtitle: "Bergamot · Lemon · Vetiver",
    description: "<p>Sparkling citrus over aromatic herbs and clean vetiver, made for bright everyday wear.</p>",
    price: 890,
    compareAtPrice: null,
    stock: 22,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-unisex",
    categoryName: "Unisex",
    size: "75 ml",
    topNotes: ["Bergamot", "Lemon"],
    heartNotes: ["Basil", "Neroli"],
    baseNotes: ["Vetiver", "White woods"],
    featured: true,
    active: true,
  },
  {
    id: "demo-musk",
    slug: "musk-blanc",
    name: "Musk Blanc",
    subtitle: "Cotton · Iris · Clean musk",
    description: "<p>An airy skin scent where powdery iris meets soft cotton and transparent white musk.</p>",
    price: 950,
    compareAtPrice: null,
    stock: 19,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-unisex",
    categoryName: "Unisex",
    size: "100 ml",
    topNotes: ["Aldehydes", "Bergamot"],
    heartNotes: ["Iris", "Cotton flower"],
    baseNotes: ["White musk", "Sandalwood"],
    featured: false,
    active: true,
  },
  {
    id: "demo-night",
    slug: "nuit-rouge",
    name: "Nuit Rouge",
    subtitle: "Cherry · Rose · Tonka",
    description: "<p>Dark cherry and velvet rose melt into tonka bean for a bold, addictive evening scent.</p>",
    price: 1190,
    compareAtPrice: 1290,
    stock: 9,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-women",
    categoryName: "Women",
    size: "75 ml",
    topNotes: ["Black cherry", "Pepper"],
    heartNotes: ["Velvet rose", "Plum"],
    baseNotes: ["Tonka", "Vanilla"],
    featured: true,
    active: true,
  },
  {
    id: "demo-atlas",
    slug: "fleur-d-atlas",
    name: "Fleur d'Atlas",
    subtitle: "Orange blossom · Cedar · Musk",
    description: "<p>Orange blossom carried on Atlas cedar and gentle musk, radiant from morning to night.</p>",
    price: 1050,
    compareAtPrice: null,
    stock: 13,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-men",
    categoryName: "Men",
    size: "100 ml",
    topNotes: ["Mandarin", "Petitgrain"],
    heartNotes: ["Orange blossom", "Jasmine"],
    baseNotes: ["Atlas cedar", "Musk"],
    featured: false,
    active: true,
  },
];

// ─── Preview / in-memory store ────────────────────────────────────────────────

const globalData = globalThis as unknown as {
  __odoraProducts?: StoreProduct[];
};

function getPreviewFilePath() {
  return resolve(process.cwd(), "data", "preview-products.json");
}

export function getPreviewProducts(): StoreProduct[] {
  if (globalData.__odoraProducts && globalData.__odoraProducts.length > 0) {
    return globalData.__odoraProducts;
  }
  const filePath = getPreviewFilePath();
  try {
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalData.__odoraProducts = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to read preview products file", err);
  }
  globalData.__odoraProducts = [...demoProducts];
  savePreviewProducts(globalData.__odoraProducts);
  return globalData.__odoraProducts;
}

export function savePreviewProducts(products: StoreProduct[]): void {
  globalData.__odoraProducts = products;
  const filePath = getPreviewFilePath();
  try {
    const dir = resolve(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(filePath, JSON.stringify(products, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write preview products file", err);
  }
}

export function upsertPreviewProduct(p: StoreProduct): void {
  const current = getPreviewProducts();
  const idx = current.findIndex((x) => x.id === p.id || x.slug === p.slug);
  if (idx >= 0) current[idx] = { ...current[idx], ...p };
  else current.unshift(p);
  savePreviewProducts(current);
}

export function deletePreviewProduct(id: string): boolean {
  const current = getPreviewProducts();
  const filtered = current.filter((p) => p.id !== id);
  if (filtered.length !== current.length) { savePreviewProducts(filtered); return true; }
  return false;
}

export function updatePreviewStock(id: string, stock: number): boolean {
  const current = getPreviewProducts();
  const p = current.find((x) => x.id === id);
  if (p) { p.stock = Math.max(0, stock); savePreviewProducts(current); return true; }
  return false;
}

export function togglePreviewFeatured(id: string): boolean {
  const current = getPreviewProducts();
  const p = current.find((x) => x.id === id);
  if (p) { p.featured = !p.featured; savePreviewProducts(current); return true; }
  return false;
}

export function togglePreviewActive(id: string): boolean {
  const current = getPreviewProducts();
  const p = current.find((x) => x.id === id);
  if (p) { p.active = !p.active; savePreviewProducts(current); return true; }
  return false;
}

// ─── Prisma → StoreProduct ────────────────────────────────────────────────────

function toStoreProduct(row: {
  id: string; slug: string; name: string; subtitle: string | null; description: string;
  price: { toNumber(): number } | number; compareAtPrice: { toNumber(): number } | number | null;
  stock: number; images: string[]; categoryId: string | null;
  category?: { name: string } | null;
  size: string; topNotes: string[]; heartNotes: string[]; baseNotes: string[];
  featured: boolean; active: boolean;
}): StoreProduct {
  const images = row.images.length ? row.images : [generatedBottle];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    price: typeof row.price === "number" ? row.price : row.price.toNumber(),
    compareAtPrice: row.compareAtPrice === null ? null : typeof row.compareAtPrice === "number" ? row.compareAtPrice : row.compareAtPrice.toNumber(),
    stock: row.stock,
    image: images[0],
    images,
    categoryId: row.categoryId,
    categoryName: row.category?.name ?? null,
    size: row.size,
    topNotes: row.topNotes,
    heartNotes: row.heartNotes,
    baseNotes: row.baseNotes,
    featured: row.featured,
    active: row.active,
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function getProducts(options?: {
  featured?: boolean;
  includeInactive?: boolean;
  categorySlug?: string;
}): Promise<StoreProduct[]> {
  noStore();
  if (process.env.USE_DEMO_DATA === "true") {
    const list = getPreviewProducts();
    const targetCat = options?.categorySlug
      ? getPreviewCategories().find((c) => c.slug === options.categorySlug)
      : null;

    return list.filter((p) => {
      if (!options?.includeInactive && !p.active) return false;
      if (options?.featured && !p.featured) return false;
      if (options?.categorySlug) {
        if (!targetCat) return false;
        const matchesId = p.categoryId === targetCat.id;
        const matchesName = p.categoryName?.toLowerCase() === targetCat.name.toLowerCase();
        if (!matchesId && !matchesName) return false;
      }
      return true;
    });
  }
  try {
    const rows = await db.product.findMany({
      where: {
        active: options?.includeInactive ? undefined : true,
        featured: options?.featured ? true : undefined,
        ...(options?.categorySlug ? { category: { slug: options.categorySlug } } : {}),
      },
      include: { category: { select: { name: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    return rows.map(toStoreProduct);
  } catch (error) {
    console.error("Product query failed; showing the preview catalogue.", error);
    const list = getPreviewProducts();
    const targetCat = options?.categorySlug
      ? getPreviewCategories().find((c) => c.slug === options.categorySlug)
      : null;

    return list.filter((p) => {
      if (!options?.includeInactive && !p.active) return false;
      if (options?.featured && !p.featured) return false;
      if (options?.categorySlug) {
        if (!targetCat) return false;
        const matchesId = p.categoryId === targetCat.id;
        const matchesName = p.categoryName?.toLowerCase() === targetCat.name.toLowerCase();
        if (!matchesId && !matchesName) return false;
      }
      return true;
    });
  }
}

export const getProductBySlug = cache(async (slug: string): Promise<StoreProduct | null> => {
  noStore();
  if (process.env.USE_DEMO_DATA === "true") {
    return getPreviewProducts().find((p) => p.slug === slug) ?? null;
  }
  try {
    const row = await db.product.findUnique({
      where: { slug },
      include: { category: { select: { name: true } } },
    });
    return row?.active ? toStoreProduct(row) : null;
  } catch (error) {
    console.error("Product query failed; checking the preview catalogue.", error);
    return getPreviewProducts().find((p) => p.slug === slug) ?? null;
  }
});
