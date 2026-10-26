import { unstable_noStore as noStore } from "next/cache";
import { cache } from "react";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { db } from "@/lib/db/client";
import { getPreviewCategories } from "@/lib/db/categories";

const generatedBottle = "/images/odora-bottle-real.png";

// Keep the verified packshots available when an older production database row
// still contains the original ODORA placeholder. The IDs are stable across the
// preview catalog and PostgreSQL, even where the researched product changed slug.
const verifiedPackshots: Record<string, string> = {
  "perfume-guerlain-gardenia-provisional": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525118/odora/products/guerlain-cruel-gardenia-candidate.jpg",
  "perfume-bleu-de-chanel": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525228/odora/products/bleu-de-chanel-eau-de-parfum.jpg",
  "marionnaud-6839457153229": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790528801/odora/marionnaud/4677d5c7e2b76546968056a39c017630.png",
  "marionnaud-8933347819725": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790529118/odora/marionnaud/b4577e1e189beb17bf52b86b33fb7053.png",
  "perfume-nishane-ani": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525123/odora/products/nishane-ani-extrait.jpg",
  "perfume-lv-imagination": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525233/odora/products/louis-vuitton-imagination.png",
  "perfume-givenchy-linterdit": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525235/odora/products/givenchy-linterdit-eau-de-parfum.webp",
  "perfume-bianco-latte": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525235/odora/products/giardini-di-toscana-bianco-latte.png",
  "marionnaud-6842485342413": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790529110/odora/marionnaud/b9fdd63057abf9c960aa5e2862c36512.png",
  "perfume-kayali-vanilla-28": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525239/odora/products/kayali-vanilla-28.png",
  "perfume-kayali-lovefest-burning-cherry-48": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525241/odora/products/kayali-lovefest-burning-cherry-48.png",
  "guerlain-cruel-gardenia-candidate": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525118/odora/products/guerlain-cruel-gardenia-candidate.jpg",
  "guerlain-cruel-gardenia": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525118/odora/products/guerlain-cruel-gardenia-candidate.jpg",
  "bleu-de-chanel-eau-de-parfum": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525228/odora/products/bleu-de-chanel-eau-de-parfum.jpg",
  "stronger-with-you-absolutely": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790528801/odora/marionnaud/4677d5c7e2b76546968056a39c017630.png",
  "ysl-myslf-eau-de-parfum": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790529118/odora/marionnaud/b4577e1e189beb17bf52b86b33fb7053.png",
  "ysl-myslf-le-parfum": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790529118/odora/marionnaud/b4577e1e189beb17bf52b86b33fb7053.png",
  "nishane-ani-extrait": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525123/odora/products/nishane-ani-extrait.jpg",
  "louis-vuitton-imagination": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525233/odora/products/louis-vuitton-imagination.png",
  "givenchy-linterdit-eau-de-parfum": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525235/odora/products/givenchy-linterdit-eau-de-parfum.webp",
  "giardini-di-toscana-bianco-latte": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525235/odora/products/giardini-di-toscana-bianco-latte.png",
  "ysl-libre-intense": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790529110/odora/marionnaud/b9fdd63057abf9c960aa5e2862c36512.png",
  "libre-intense-edp": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790529110/odora/marionnaud/b9fdd63057abf9c960aa5e2862c36512.png",
  "kayali-vanilla-28": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525239/odora/products/kayali-vanilla-28.png",
  "kayali-lovefest-burning-cherry-48": "https://res.cloudinary.com/dxg2nsnkj/image/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/v1790525241/odora/products/kayali-lovefest-burning-cherry-48.png",
};

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  brand?: string | null;
  sourceProductId?: string | null;
  sourceUrl?: string | null;
  categories?: string[];
  sourceTags?: string[];
  sourceImages?: string[];
  variants?: Array<{ id?: number | string; title: string; size?: string | null; price: number; compareAtPrice?: number | null; available: boolean; sku?: string | null }>;
  subtitle: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  image: string;
  images: string[];
  categoryId: string | null;
  categoryIds?: string[];
  categoryName: string | null; // denormalised for display
  size: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  featured: boolean;
  active: boolean;
};

function withVerifiedPackshot(product: StoreProduct): StoreProduct {
  const verifiedPackshot = verifiedPackshots[product.id] ?? verifiedPackshots[product.slug];
  if (!verifiedPackshot) return product;

  return {
    ...product,
    image: verifiedPackshot,
    images: [
      verifiedPackshot,
      ...product.images.filter((image) => image !== generatedBottle && image !== verifiedPackshot),
    ],
  };
}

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

// The local preview catalog is intentionally limited to the owner's requested
// products. Keep the generic demo catalog available for hosted fallback mode.
export const requestedPerfumes: StoreProduct[] = [
  {
    id: "perfume-guerlain-gardenia-provisional", slug: "guerlain-cruel-gardenia-candidate",
    name: "Guerlain Cruel Gardénia (correspondance à confirmer)", subtitle: "Gardénia · Ylang-ylang · Muscs",
    description: "<p>Piste provisoire pour « GPL Gardaine » : une interprétation douce et musquée du gardénia, avec un accord floral de gardénia et d’ylang-ylang. Identification à confirmer.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-unisex", categoryName: "Unisexe", size: "100 ml",
    topNotes: ["Rose", "Néroli"], heartNotes: ["Gardénia", "Ylang-ylang"], baseNotes: ["Muscs", "Pêche"], featured: false, active: true,
  },
  {
    id: "perfume-bleu-de-chanel", slug: "bleu-de-chanel-eau-de-parfum", name: "BLEU DE CHANEL Eau de Parfum", subtitle: "Aromatique · Boisé · Ambré",
    description: "<p>Une composition aromatique et boisée, relevée de facettes ambrées et musquées, avec du cèdre et du bois de santal de Nouvelle-Calédonie.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-men", categoryName: "Hommes", size: "100 ml",
    topNotes: ["Agrumes", "Aromates"], heartNotes: ["Notes ambrées", "Cèdre"], baseNotes: ["Bois de santal", "Musc"], featured: true, active: true,
  },
  {
    id: "perfume-stronger-with-you-absolutely", slug: "stronger-with-you-absolutely", name: "Emporio Armani Stronger With You Absolutely", subtitle: "Rhum · Lavande · Vanille",
    description: "<p>Un accord de rhum et d’élémi rencontre la lavande, puis un fond de cèdre fumé et de vanille de Madagascar.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-men", categoryName: "Hommes", size: "100 ml",
    topNotes: ["Accord de rhum", "Bergamote", "Élémi"], heartNotes: ["Lavande"], baseNotes: ["Vanille", "Cèdre fumé"], featured: false, active: true,
  },
  {
    id: "perfume-myslf-noir", slug: "ysl-myslf-eau-de-parfum", name: "Yves Saint Laurent MYSLF Eau de Parfum (version à confirmer)", subtitle: "Bergamote · Fleur d’oranger · Patchouli",
    description: "<p>Interprétation de « MYSELF Noir » comme MYSLF Eau de Parfum : une composition boisée florale avec bergamote, fleur d’oranger et patchouli. Variante exacte à confirmer.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-men", categoryName: "Hommes", size: "100 ml",
    topNotes: ["Bergamote de Calabre", "Vert de bergamote"], heartNotes: ["Fleur d’oranger"], baseNotes: ["Patchouli", "Ambrofix"], featured: false, active: true,
  },
  {
    id: "perfume-nishane-ani", slug: "nishane-ani-extrait", name: "NISHANE ANI Extrait de Parfum", subtitle: "Épicé · Boisé · Vanillé",
    description: "<p>Un extrait épicé et boisé où bergamote, gingembre bleu et poivre rose précèdent rose turque, cardamome, vanille et baumes.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-extrait", categoryName: "Extrait de Parfum", size: "100 ml",
    topNotes: ["Bergamote", "Notes vertes", "Gingembre bleu", "Poivre rose"], heartNotes: ["Cassis", "Rose turque", "Cardamome"], baseNotes: ["Patchouli", "Cèdre", "Vanille", "Benjoin", "Ambre gris", "Musc", "Santal"], featured: true, active: true,
  },
  {
    id: "perfume-lv-imagination", slug: "louis-vuitton-imagination", name: "Louis Vuitton Imagination", subtitle: "Bergamote · Thé noir · Ambre",
    description: "<p>Une composition fraîche et épicée qui associe des agrumes lumineux et un accord de thé noir à une base ambrée.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-men", categoryName: "Hommes", size: "100 ml",
    topNotes: ["Bergamote", "Agrumes"], heartNotes: ["Thé noir", "Épices"], baseNotes: ["Ambre", "Ambrox"], featured: false, active: true,
  },
  {
    id: "perfume-givenchy-linterdit", slug: "givenchy-linterdit-eau-de-parfum", name: "Givenchy L’Interdit Eau de Parfum", subtitle: "Fleurs blanches · Patchouli · Vétiver",
    description: "<p>Un bouquet de fleur d’oranger, jasmin sambac et tubéreuse rencontre la profondeur boisée du patchouli et du vétiver.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-women", categoryName: "Femmes", size: "80 ml",
    topNotes: ["Bergamote", "Gingembre"], heartNotes: ["Fleur d’oranger", "Jasmin sambac", "Tubéreuse"], baseNotes: ["Patchouli", "Vétiver"], featured: false, active: true,
  },
  {
    id: "perfume-bianco-latte", slug: "giardini-di-toscana-bianco-latte", name: "Giardini di Toscana Bianco Latte", subtitle: "Caramel · Miel · Vanille",
    description: "<p>Une fragrance ambrée gourmande : le caramel s’ouvre sur un cœur de miel et de coumarine, puis s’adoucit en vanille et muscs blancs.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-unisex", categoryName: "Unisexe", size: "100 ml",
    topNotes: ["Caramel"], heartNotes: ["Miel", "Coumarine"], baseNotes: ["Vanille", "Muscs blancs"], featured: false, active: true,
  },
  {
    id: "perfume-ysl-libre-intense", slug: "ysl-libre-intense", name: "Yves Saint Laurent Libre Intense", subtitle: "Lavande · Fleur d’oranger · Vanille",
    description: "<p>Une interprétation intense de Libre qui met en tension la lavande et la fleur d’oranger dans un sillage floral ambré et vanillé.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-women", categoryName: "Femmes", size: "90 ml",
    topNotes: ["Mandarine", "Bergamote"], heartNotes: ["Lavande", "Fleur d’oranger", "Orchidée"], baseNotes: ["Vanille", "Fève tonka", "Ambre"], featured: false, active: true,
  },
  {
    id: "perfume-kayali-vanilla-28", slug: "kayali-vanilla-28", name: "KAYALI Vanilla | 28", subtitle: "Vanille · Sucre brun · Tonka",
    description: "<p>Une vanille gourmande et chaleureuse, adoucie par la fève tonka, le sucre brun, les bois ambrés et le musc.</p>", price: 0, compareAtPrice: null, stock: 3,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-women", categoryName: "Femmes", size: "100 ml",
    topNotes: ["Orchidée vanillée", "Jasmin"], heartNotes: ["Fève tonka"], baseNotes: ["Sucre brun", "Bois ambrés", "Musc", "Patchouli"], featured: true, active: true,
  },
  {
    id: "perfume-kayali-lovefest-burning-cherry-48", slug: "kayali-lovefest-burning-cherry-48", name: "KAYALI Lovefest Burning Cherry | 48", subtitle: "Cerise noire · Praline · Bois fumés",
    description: "<p>Une cerise noire et une framboise gourmandes se mêlent à la praline, puis au palo santo, au bois de gaïac et au patchouli.</p>", price: 0, compareAtPrice: null, stock: 1,
    image: "/images/odora-bottle-real.png", images: ["/images/odora-bottle-real.png"], categoryId: "cat-women", categoryName: "Femmes", size: "100 ml",
    topNotes: ["Cerise noire", "Bergamote", "Framboise"], heartNotes: ["Rose", "Jasmin", "Héliotrope", "Praline"], baseNotes: ["Palo santo", "Patchouli", "Bois de gaïac", "Vétiver"], featured: false, active: true,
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
        globalData.__odoraProducts = (parsed as StoreProduct[]).map(withVerifiedPackshot);
        return globalData.__odoraProducts;
      }
    }
  } catch (err) {
    console.error("Failed to read preview products file", err);
  }
  globalData.__odoraProducts = requestedPerfumes.map(withVerifiedPackshot);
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
  id: string; slug: string; name: string; brand?: string | null; sourceProductId?: string | null; sourceUrl?: string | null;
  categories?: string[]; sourceTags?: string[]; sourceImages?: string[]; variants?: unknown;
  subtitle: string | null; description: string;
  price: { toNumber(): number } | number; compareAtPrice: { toNumber(): number } | number | null;
  stock: number; images: string[]; categoryId: string | null; categoryIds?: string[];
  category?: { name: string } | null;
  size: string; topNotes: string[]; heartNotes: string[]; baseNotes: string[];
  featured: boolean; active: boolean;
}): StoreProduct {
  const verifiedPackshot = verifiedPackshots[row.id] ?? verifiedPackshots[row.slug];
  const storedImages = row.images.length ? row.images : [generatedBottle];
  const images = verifiedPackshot
    ? [verifiedPackshot, ...storedImages.filter((image) => image !== generatedBottle && image !== verifiedPackshot)]
    : storedImages;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand ?? null,
    sourceProductId: row.sourceProductId ?? null,
    sourceUrl: row.sourceUrl ?? null,
    categories: row.categories ?? [],
    sourceTags: row.sourceTags ?? [],
    sourceImages: row.sourceImages ?? [],
    variants: Array.isArray(row.variants) ? row.variants as StoreProduct["variants"] : [],
    subtitle: row.subtitle,
    description: row.description,
    price: typeof row.price === "number" ? row.price : row.price.toNumber(),
    compareAtPrice: row.compareAtPrice === null ? null : typeof row.compareAtPrice === "number" ? row.compareAtPrice : row.compareAtPrice.toNumber(),
    stock: row.stock,
    image: images[0],
    images,
    categoryId: row.categoryId,
    categoryIds: row.categoryIds ?? (row.categoryId ? [row.categoryId] : []),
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
  brand?: string;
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
      if (options?.brand && p.brand?.toLowerCase() !== options.brand.toLowerCase()) return false;
      if (options?.categorySlug) {
        if (!targetCat) return false;
        const matchesId = p.categoryId === targetCat.id;
        const matchesSelectedCategory = p.categoryIds?.includes(targetCat.id) ?? false;
        const matchesName = p.categoryName?.toLowerCase() === targetCat.name.toLowerCase();
        const matchesCategoryList = p.categories?.some((name) => name.toLowerCase() === targetCat.name.toLowerCase()) ?? false;
        if (!matchesId && !matchesSelectedCategory && !matchesName && !matchesCategoryList) return false;
      }
      return true;
    });
  }
  try {
    const targetCategory = options?.categorySlug
      ? await db.category.findUnique({ where: { slug: options.categorySlug }, select: { id: true, name: true } })
      : null;
    const rows = await db.product.findMany({
      where: {
        active: options?.includeInactive ? undefined : true,
        featured: options?.featured ? true : undefined,
        ...(options?.brand ? { brand: { equals: options.brand, mode: "insensitive" as const } } : {}),
        ...(options?.categorySlug ? {
          OR: [
            { category: { slug: options.categorySlug } },
            ...(targetCategory ? [{ categoryIds: { has: targetCategory.id } }] : []),
            ...(targetCategory ? [{ categories: { has: targetCategory.name } }] : []),
          ],
        } : {}),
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
      if (options?.brand && p.brand?.toLowerCase() !== options.brand.toLowerCase()) return false;
      if (options?.categorySlug) {
        if (!targetCat) return false;
        const matchesId = p.categoryId === targetCat.id;
        const matchesSelectedCategory = p.categoryIds?.includes(targetCat.id) ?? false;
        const matchesName = p.categoryName?.toLowerCase() === targetCat.name.toLowerCase();
        const matchesCategoryList = p.categories?.some((name) => name.toLowerCase() === targetCat.name.toLowerCase()) ?? false;
        if (!matchesId && !matchesSelectedCategory && !matchesName && !matchesCategoryList) return false;
      }
      return true;
    });
  }
}

export async function getBrands(): Promise<string[]> {
  noStore();
  if (process.env.USE_DEMO_DATA === "true") {
    return [...new Set(getPreviewProducts().map((product) => product.brand).filter((brand): brand is string => Boolean(brand)))].sort((a, b) => a.localeCompare(b));
  }
  try {
    const rows = await db.product.findMany({
      where: { active: true, brand: { not: null } },
      select: { brand: true },
      distinct: ["brand"],
      orderBy: { brand: "asc" },
    });
    return rows.map((row) => row.brand).filter((brand): brand is string => Boolean(brand));
  } catch {
    return [...new Set(getPreviewProducts().map((product) => product.brand).filter((brand): brand is string => Boolean(brand)))].sort((a, b) => a.localeCompare(b));
  }
}

export async function getProductById(id: string): Promise<StoreProduct | null> {
  noStore();
  if (process.env.USE_DEMO_DATA === "true") {
    return getPreviewProducts().find((product) => product.id === id) ?? null;
  }
  try {
    const row = await db.product.findUnique({
      where: { id },
      include: { category: { select: { name: true } } },
    });
    return row ? toStoreProduct(row) : null;
  } catch (error) {
    console.error("Product query failed; checking the preview catalogue.", error);
    return getPreviewProducts().find((product) => product.id === id) ?? null;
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
