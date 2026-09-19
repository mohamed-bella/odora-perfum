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
    subtitle: "Ambre · Bois précieux · Nuit",
    description: "<p>Une composition ténébreuse et enveloppante où le safran et la rose noire se fondent dans un oud chaleureux et une vanille fumée.</p>",
    price: 1290,
    compareAtPrice: null,
    stock: 12,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-extrait",
    categoryName: "Extrait de Parfum",
    size: "100 ml",
    topNotes: ["Safran", "Poivre rose"],
    heartNotes: ["Rose noire", "Encens"],
    baseNotes: ["Oud", "Vanille fumée"],
    featured: true,
    active: true,
  },
  {
    id: "demo-santal",
    slug: "santal-dore",
    name: "Santal Doré",
    subtitle: "Bois de santal · Iris · Peau",
    description: "<p>Un santal onctueux et un iris lumineux, adoucis par le musc pour un sillage intime et magnétiquement discret.</p>",
    price: 1150,
    compareAtPrice: null,
    stock: 7,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-edp",
    categoryName: "Eau de Parfum",
    size: "100 ml",
    topNotes: ["Bergamote", "Cardamome"],
    heartNotes: ["Iris", "Feuille de violette"],
    baseNotes: ["Bois de santal", "Musc blanc"],
    featured: true,
    active: true,
  },
  {
    id: "demo-neroli",
    slug: "neroli-serein",
    name: "Néroli Serein",
    subtitle: "Agrumes · Fleur d'oranger · Lumière",
    description: "<p>Un néroli lumineux, petit-grain et fleur d'oranger portés par un cèdre pur et des muscs minéraux.</p>",
    price: 980,
    compareAtPrice: null,
    stock: 18,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-unisex",
    categoryName: "Unisexe",
    size: "75 ml",
    topNotes: ["Néroli", "Petit-grain"],
    heartNotes: ["Fleur d'oranger", "Jasmin"],
    baseNotes: ["Cèdre", "Musc minéral"],
    featured: true,
    active: true,
  },
  {
    id: "demo-ambre",
    slug: "ambre-silencieux",
    name: "Ambre Silencieux",
    subtitle: "Résine · Tabac blond · Or",
    description: "<p>Un ambre raffiné aux feuilles de tabac, benjoin et une touche délicate de cacao pur.</p>",
    price: 1390,
    compareAtPrice: 1490,
    stock: 4,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-extrait",
    categoryName: "Extrait de Parfum",
    size: "100 ml",
    topNotes: ["Cannelle", "Élémi"],
    heartNotes: ["Feuille de tabac", "Cacao"],
    baseNotes: ["Ambre", "Benjoin"],
    featured: false,
    active: true,
  },
  {
    id: "demo-rose",
    slug: "rose-lumiere",
    name: "Rose Lumière",
    subtitle: "Rose · Pivoine · Cachemire",
    description: "<p>Une composition éclatante de rose adoucie par des pétales de pivoine et un voile de musc cachemire soyeux.</p>",
    price: 1090,
    compareAtPrice: null,
    stock: 15,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-women",
    categoryName: "Femmes",
    size: "100 ml",
    topNotes: ["Poivre rose", "Poire"],
    heartNotes: ["Rose", "Pivoine"],
    baseNotes: ["Musc cachemire", "Ambre"],
    featured: true,
    active: true,
  },
  {
    id: "demo-oud",
    slug: "oud-majeste",
    name: "Oud Majesté",
    subtitle: "Oud · Safran · Cuir noble",
    description: "<p>Oud précieux et safran enveloppés d'un cuir velouté pour une signature olfactive opulente en soirée.</p>",
    price: 1490,
    compareAtPrice: 1590,
    stock: 6,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-arabic",
    categoryName: "Oriental & Arabe",
    size: "100 ml",
    topNotes: ["Safran", "Noix de muscade"],
    heartNotes: ["Oud", "Bois de rose"],
    baseNotes: ["Cuir", "Ambre"],
    featured: true,
    active: true,
  },
  {
    id: "demo-citrus",
    slug: "citrus-atelier",
    name: "Citrus Atelier",
    subtitle: "Bergamote · Citron · Vétiver",
    description: "<p>Agrumes scintillants sur lit d'herbes aromatiques et vétiver épuré, conçu pour une fraîcheur éclatante au quotidien.</p>",
    price: 890,
    compareAtPrice: null,
    stock: 22,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-unisex",
    categoryName: "Unisexe",
    size: "75 ml",
    topNotes: ["Bergamote", "Citron"],
    heartNotes: ["Basilic", "Néroli"],
    baseNotes: ["Vétiver", "Bois blancs"],
    featured: true,
    active: true,
  },
  {
    id: "demo-musk",
    slug: "musk-blanc",
    name: "Musk Blanc",
    subtitle: "Coton · Iris · Musc pur",
    description: "<p>Un parfum de peau aérien où l'iris poudré rencontre le coton doux et un musc blanc immaculé.</p>",
    price: 950,
    compareAtPrice: null,
    stock: 19,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-unisex",
    categoryName: "Unisexe",
    size: "100 ml",
    topNotes: ["Aldéhydes", "Bergamote"],
    heartNotes: ["Iris", "Fleur de coton"],
    baseNotes: ["Musc blanc", "Bois de santal"],
    featured: false,
    active: true,
  },
  {
    id: "demo-night",
    slug: "nuit-rouge",
    name: "Nuit Rouge",
    subtitle: "Cerise noire · Rose velours · Tonka",
    description: "<p>Cerise noire gourmande et rose veloutée s'épanouissant sur une fève tonka suave pour un sillage audacieux et captivant.</p>",
    price: 1190,
    compareAtPrice: 1290,
    stock: 9,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-women",
    categoryName: "Femmes",
    size: "75 ml",
    topNotes: ["Cerise noire", "Poivre"],
    heartNotes: ["Rose velours", "Prune"],
    baseNotes: ["Fève tonka", "Vanille"],
    featured: true,
    active: true,
  },
  {
    id: "demo-atlas",
    slug: "fleur-d-atlas",
    name: "Fleur d'Atlas",
    subtitle: "Fleur d'oranger · Cèdre de l'Atlas · Musc",
    description: "<p>Fleur d'oranger marocaine portée par le cèdre de l'Atlas et un musc doux, éclatante du matin au soir.</p>",
    price: 1050,
    compareAtPrice: null,
    stock: 13,
    image: generatedBottle,
    images: [generatedBottle],
    categoryId: "cat-men",
    categoryName: "Hommes",
    size: "100 ml",
    topNotes: ["Mandarine", "Petit-grain"],
    heartNotes: ["Fleur d'oranger", "Jasmin"],
    baseNotes: ["Cèdre de l'Atlas", "Musc"],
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
