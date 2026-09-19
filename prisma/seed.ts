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
    create: { slug: "arabic", name: "Oriental & Arabe", sortOrder: 2 },
  });

  // Seed products
  const products = [
    {
      slug: "velours-noir",
      name: "Velours Noir",
      subtitle: "Ambre · Bois précieux · Nuit",
      description: "<p>Une composition ténébreuse et enveloppante où le safran et la rose noire se fondent dans un oud chaleureux et une vanille fumée.</p>",
      price: 1290,
      stock: 12,
      images: ["/images/odora-bottle-real.png"],
      categoryId: extrait.id,
      size: "100 ml",
      topNotes: ["Safran", "Poivre rose"],
      heartNotes: ["Rose noire", "Encens"],
      baseNotes: ["Oud", "Vanille fumée"],
      featured: true,
    },
    {
      slug: "santal-dore",
      name: "Santal Doré",
      subtitle: "Bois de santal · Iris · Peau",
      description: "<p>Un santal onctueux et un iris lumineux, adoucis par le musc pour un sillage intime et magnétiquement discret.</p>",
      price: 1150,
      stock: 7,
      images: ["/images/odora-bottle-real.png"],
      categoryId: edp.id,
      size: "100 ml",
      topNotes: ["Bergamote", "Cardamome"],
      heartNotes: ["Iris", "Feuille de violette"],
      baseNotes: ["Bois de santal", "Musc blanc"],
      featured: true,
    },
    {
      slug: "oud-majeste",
      name: "Oud Majesté",
      subtitle: "Oud · Safran · Cuir noble",
      description: "<p>Oud précieux et safran enveloppés d'un cuir velouté pour une signature olfactive opulente en soirée.</p>",
      price: 1490,
      stock: 6,
      images: ["/images/odora-bottle-real.png"],
      categoryId: arabic.id,
      size: "100 ml",
      topNotes: ["Safran", "Noix de muscade"],
      heartNotes: ["Oud", "Bois de rose"],
      baseNotes: ["Cuir", "Ambre"],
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
