import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Seed categories
  const edp = await prisma.category.upsert({
    where: { slug: "eau-de-parfum" },
    update: {},
    create: { slug: "eau-de-parfum", name: "Eau de Parfum", sortOrder: 0 },
  });

  const extrait = await prisma.category.upsert({
    where: { slug: "extrait-de-parfum" },
    update: {},
    create: { slug: "extrait-de-parfum", name: "Extrait de Parfum", sortOrder: 1 },
  });

  const arabic = await prisma.category.upsert({
    where: { slug: "arabic" },
    update: {},
    create: { slug: "arabic", name: "Arabic", sortOrder: 2 },
  });

  // Seed products
  const products = [
    {
      slug: "velours-noir",
      name: "Velours Noir",
      subtitle: "Amber · Woods · Midnight",
      description: "<p>A dark, enveloping composition where saffron and black rose settle into warm oud and smoked vanilla.</p>",
      price: 1290,
      stock: 12,
      images: ["/images/odora-bottle-real.png"],
      categoryId: extrait.id,
      size: "100 ml",
      topNotes: ["Saffron", "Pink pepper"],
      heartNotes: ["Black rose", "Incense"],
      baseNotes: ["Oud", "Smoked vanilla"],
      featured: true,
    },
    {
      slug: "santal-dore",
      name: "Santal Doré",
      subtitle: "Sandalwood · Iris · Skin",
      description: "<p>Creamy sandalwood and luminous iris, softened with musk for an intimate, quietly magnetic trail.</p>",
      price: 1150,
      stock: 7,
      images: ["/images/odora-bottle-real.png"],
      categoryId: edp.id,
      size: "100 ml",
      topNotes: ["Bergamot", "Cardamom"],
      heartNotes: ["Iris", "Violet leaf"],
      baseNotes: ["Sandalwood", "White musk"],
      featured: true,
    },
    {
      slug: "oud-majeste",
      name: "Oud Majesté",
      subtitle: "Oud · Saffron · Leather",
      description: "<p>Precious oud and saffron wrapped in polished leather for an opulent evening signature.</p>",
      price: 1490,
      stock: 6,
      images: ["/images/odora-bottle-real.png"],
      categoryId: arabic.id,
      size: "100 ml",
      topNotes: ["Saffron", "Nutmeg"],
      heartNotes: ["Oud", "Rosewood"],
      baseNotes: ["Leather", "Amber"],
      featured: true,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }

  console.log("Seeded categories and products.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
