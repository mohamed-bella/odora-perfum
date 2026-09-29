import { PrismaClient, type Prisma } from "@prisma/client";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const prisma = new PrismaClient();

type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  brand?: string | null;
  sourceProductId?: string | null;
  sourceUrl?: string | null;
  categories?: string[];
  sourceTags?: string[];
  sourceImages?: string[];
  variants?: Prisma.InputJsonValue;
  subtitle: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
  category: string;
  categoryName?: string;
  size: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  featured: boolean;
  active: boolean;
};

async function main() {
  const fullCatalogPath = resolve(process.cwd(), "data/marionnaud-products.json");
  const usingFullCatalog = existsSync(fullCatalogPath);
  const products = JSON.parse(
    readFileSync(usingFullCatalog ? fullCatalogPath : resolve(process.cwd(), "data/preview-products.json"), "utf8"),
  ) as CatalogProduct[];
  const catalogProducts = usingFullCatalog
    ? products
    : products.filter((product) => product.id.startsWith("perfume-"));

  const categoryPath = resolve(process.cwd(), "data/marionnaud-categories.json");
  const sourceCategories = existsSync(categoryPath)
    ? JSON.parse(readFileSync(categoryPath, "utf8")) as Array<{ slug: string; name: string; sortOrder?: number; active?: boolean }>
    : [];
  const categories = new Map<string, string>();
  const fallbackCategories = sourceCategories.length ? [] : [
    ["eau-de-parfum", "Eau de Parfum", 0],
    ["extrait-de-parfum", "Extrait de Parfum", 1],
    ["parfum", "Parfum", 2],
    ["eau-de-parfum-intense", "Eau de Parfum Intense", 3],
  ] as const;
  const categoriesToSeed = new Map<string, { slug: string; name: string; sortOrder: number }>();
  for (const [slug, name, sortOrder] of fallbackCategories) {
    categoriesToSeed.set(slug, { slug, name, sortOrder });
  }
  for (const category of sourceCategories) {
    categoriesToSeed.set(category.slug, {
      slug: category.slug,
      name: category.name,
      sortOrder: category.sortOrder ?? categoriesToSeed.size,
    });
  }

  for (const { slug, name, sortOrder } of categoriesToSeed.values()) {
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name, sortOrder, active: true },
      create: { slug, name, sortOrder, active: true },
    });
    categories.set(name, category.id);
  }

  const importedProductIds: string[] = [];
  for (const product of catalogProducts) {
    const categoryName = product.categoryName ?? product.category;
    const categoryId = categories.get(categoryName);
    if (!categoryId) throw new Error(`Missing category for ${product.name}: ${categoryName}`);

    const data = {
      name: product.name,
      brand: product.brand ?? null,
      sourceProductId: product.sourceProductId ?? null,
      sourceUrl: product.sourceUrl ?? null,
      categories: product.categories ?? [],
      sourceTags: product.sourceTags ?? [],
      sourceImages: product.sourceImages ?? [],
      variants: product.variants ?? [],
      subtitle: product.subtitle,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      stock: product.stock,
      images: product.images,
      categoryId,
      size: product.size,
      topNotes: product.topNotes,
      heartNotes: product.heartNotes,
      baseNotes: product.baseNotes,
      featured: product.featured,
      active: product.active,
    };

    const [bySourceId, bySlug, byId] = await Promise.all([
      product.sourceProductId
        ? prisma.product.findUnique({ where: { sourceProductId: product.sourceProductId }, select: { id: true } })
        : Promise.resolve(null),
      prisma.product.findUnique({ where: { slug: product.slug }, select: { id: true } }),
      prisma.product.findUnique({ where: { id: product.id }, select: { id: true } }),
    ]);
    const matchedIds = new Set([bySourceId?.id, bySlug?.id, byId?.id].filter((id): id is string => Boolean(id)));
    if (matchedIds.size > 1) {
      throw new Error(`Conflicting database rows for ${product.name} (${product.slug}).`);
    }
    const existing = bySourceId ?? bySlug ?? byId;
    const saved = existing
      ? await prisma.product.update({ where: { id: existing.id }, data })
      : await prisma.product.create({ data: { id: product.id, slug: product.slug, ...data } });
    importedProductIds.push(saved.id);
  }

  await prisma.category.updateMany({
    where: { active: true, slug: { notIn: [...categoriesToSeed.keys()] } },
    data: { active: false },
  });
  await prisma.product.updateMany({
    where: {
      active: true,
      id: { notIn: importedProductIds },
      OR: [
        { id: { startsWith: "demo-" } },
        { id: { startsWith: "perfume-" } },
        { sourceProductId: { not: null } },
      ],
    },
    data: { active: false },
  });

  console.log(`Seeded ${catalogProducts.length} products from ${usingFullCatalog ? "the Marionnaud catalog" : "the local requested preview"}.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
