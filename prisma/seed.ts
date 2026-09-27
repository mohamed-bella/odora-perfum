import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const prisma = new PrismaClient();

type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
  category: string;
  size: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  featured: boolean;
  active: boolean;
};

async function main() {
  const products = JSON.parse(
    readFileSync(resolve(process.cwd(), "data/preview-products.json"), "utf8"),
  ) as CatalogProduct[];
  const requestedProducts = products.filter((product) => product.id.startsWith("perfume-"));

  const categories = new Map<string, string>();
  for (const [slug, name, sortOrder] of [
    ["eau-de-parfum", "Eau de Parfum", 0],
    ["extrait-de-parfum", "Extrait de Parfum", 1],
    ["parfum", "Parfum", 2],
    ["eau-de-parfum-intense", "Eau de Parfum Intense", 3],
  ] as const) {
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name, sortOrder, active: true },
      create: { slug, name, sortOrder, active: true },
    });
    categories.set(name, category.id);
  }

  for (const product of requestedProducts) {
    const categoryId = categories.get(product.category);
    if (!categoryId) throw new Error(`Missing category for ${product.name}: ${product.category}`);

    const data = {
      name: product.name,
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

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: data,
      create: { id: product.id, slug: product.slug, ...data },
    });
  }

  console.log(`Seeded ${requestedProducts.length} requested perfume products.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
