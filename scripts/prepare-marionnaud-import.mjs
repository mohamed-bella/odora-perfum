import { existsSync, readFileSync, writeFileSync } from "node:fs";

const source = JSON.parse(readFileSync("data/marionnaud-perfumes-source.json", "utf8"));
const irrelevantProductTitle = /\b(?:huile de parfum|lait de parfum nutritif|liqu\.?paint\d*|lipstick)\b/i;
const catalogSource = source.filter((product) => !irrelevantProductTitle.test(String(product.title ?? "")));
const excludedProducts = source.filter((product) => irrelevantProductTitle.test(String(product.title ?? "")));
const oldCatalog = existsSync("data/preview-products.json")
  ? JSON.parse(readFileSync("data/preview-products.json", "utf8"))
  : [];
const cloudinaryMap = existsSync("data/marionnaud-cloudinary-map.json")
  ? JSON.parse(readFileSync("data/marionnaud-cloudinary-map.json", "utf8"))
  : {};

const fragranceCategory = /^(?:EAU DE (?:PARFUM|TOILETTE|COLOGNE|FRAICHE)(?:\b.*)?|EXTRAIT DE PARFUM(?:\b.*)?|PARFUM(?:\s+(?:HOMME|FEMME|F[ÉE]MININ|MASCULIN|MIXTE|INTENSE|UNISEX|UNISEXE))?|COLOGNE)$/i;
const excludedBrandTag = /^(?:202\d\s+|SINGLE|NOUVEAUT|CODE|COFFRET|SET(?:\s|$)|SOIN|SOINS|HYDRATANT|GEL CORPS|VISAGE|PARFUM|EAU DE|EXTRAIT DE|HUGO PARFUM)/i;
const marketingTag = /^(?:202\d\s+|SINGLE|NOUVEAUT|CODE$)/i;
const knownBrandTags = new Map();
for (const product of catalogSource) {
  for (const tag of product.tags ?? []) {
    const value = String(tag).trim();
    if (value && !fragranceCategory.test(value) && !excludedBrandTag.test(value)) {
      knownBrandTags.set(value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), value);
    }
  }
  if (product.vendor && product.vendor.toLowerCase() !== "marionnaud maroc") {
    knownBrandTags.set(product.vendor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), product.vendor);
  }
}

const aliases = new Map([
  ["ysl", "Yves Saint Laurent"],
  ["ysl beaute", "Yves Saint Laurent"],
  ["yves saint laurent", "Yves Saint Laurent"],
  ["armani", "Armani"],
  ["giorgio armani", "Armani"],
  ["emporio armani", "Emporio Armani"],
  ["dolce&gabbana", "Dolce & Gabbana"],
  ["dolce & gabbana", "Dolce & Gabbana"],
  ["dolce & gabbana light blue", "Dolce & Gabbana"],
  ["paco rabanne", "Rabanne"],
  ["rabanne", "Rabanne"],
  ["lancôme", "Lancôme"],
  ["lancome", "Lancôme"],
  ["lancôme privé", "Lancôme"],
  ["hugo boss collection", "Hugo Boss"],
  ["hugo boss boss the scent magnetic", "Hugo Boss"],
  ["givenchy gentleman society", "Givenchy"],
  ["ellie saab", "Elie Saab"],
  ["shophie la girafe", "Sophie La Girafe"],
  ["sophie la girafe", "Sophie La Girafe"],
  ["zadig&voltaire", "Zadig & Voltaire"],
  ["zadig & voltaire", "Zadig & Voltaire"],
  ["viktor&rolf", "Viktor & Rolf"],
  ["viktor & rolf", "Viktor & Rolf"],
  ["hermès", "Hermès"],
  ["hermes", "Hermès"],
  ["macheal kors", "Michael Kors"],
  ["micheal kors", "Michael Kors"],
  ["kilian", "Kilian"],
  ["hugo boss", "Hugo Boss"],
  ["givenchy", "Givenchy"],
  ["issey miyake", "Issey Miyake"],
  ["tom ford", "Tom Ford"],
]);

function canonicalBrand(raw) {
  const value = String(raw ?? "").trim();
  if (!value || value.toLowerCase() === "marionnaud maroc") return null;
  const normalized = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (aliases.has(normalized)) return aliases.get(normalized);
  const familyPrefixes = [
    ["dolce & gabbana", "Dolce & Gabbana"], ["dolce&gabbana", "Dolce & Gabbana"],
    ["givenchy", "Givenchy"], ["hugo boss", "Hugo Boss"], ["lancôme", "Lancôme"],
    ["lancome", "Lancôme"], ["zadig", "Zadig & Voltaire"], ["viktor", "Viktor & Rolf"],
  ];
  const family = familyPrefixes.find(([prefix]) => normalized.startsWith(prefix.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));
  if (family) return family[1];
  return value
    .split(/\s+/)
    .map((word) => word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word)
    .join(" ");
}

function inferBrand(product) {
  const handleOverrides = new Map([
    ["24-rue-de-l-universite-eau-de-parfum", "Yves Saint Laurent"],
    ["dolce-gabbana-light-blue-eau-de-parfum-homme", "Dolce & Gabbana"],
    ["invictus-le-parfum", "Rabanne"],
  ]);
  if (handleOverrides.has(product.handle)) return handleOverrides.get(product.handle);
  const title = String(product.title ?? "");
  if (/^COFFRET\s*[-:]\s*HERM[ÈE]S\b/i.test(title)
    || /^COFFRET\s*[-:]\s*TERRE\s+D['’]HERM[ÈE]S\b/i.test(title)
    || /^HERM[ÈE]S\b/i.test(title)) return "Hermès";
  const normalizedTitle = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const sourceTags = (product.tags ?? []).map((tag) => String(tag).trim());
  const productBrandTags = sourceTags
    .filter((tag) => knownBrandTags.has(tag.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()))
    .sort((a, b) => b.length - a.length);
  const titleMatch = productBrandTags.find((tag) => normalizedTitle.includes(tag.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));
  if (titleMatch) return canonicalBrand(titleMatch);

  const vendor = canonicalBrand(product.vendor);
  if (vendor) return vendor;
  if (productBrandTags.length === 1) return canonicalBrand(productBrandTags[0]);

  const productType = String(product.product_type ?? "").trim();
  if (productType && !fragranceCategory.test(productType)) return canonicalBrand(productType);

  const brandTitle = title.replace(/^(?:COFFRET(?:\s+XMAS\d+|\s+SPRING\s+\d{4})?|SET(?:\s+CADEAU)?)\s*[-:]\s*/i, "");
  const prefix = brandTitle.match(/^(.+?)\s+-\s+/)?.[1]?.trim();
  if (prefix) return canonicalBrand(prefix);
  return "Marque à identifier";
}

function decodeEntities(text) {
  return text
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(Number.parseInt(n, 16)));
}

function plainTextFromHtml(html) {
  return decodeEntities(String(html ?? "")
    .replace(/<(script|style|iframe|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|h[1-6]|tr|section)>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[\t\f\v ]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

function descriptionFromHtml(html) {
  const plain = plainTextFromHtml(html);
  return plain
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 40)
    .map((line) => `<p>${line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
    .join("");
}

function extractNotes(html) {
  const lines = plainTextFromHtml(html).split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const labels = [
    { key: "topNotes", pattern: /^(?:notes?\s+(?:de\s+)?t[eê]te|top\s+notes?)\s*[:\-–]?\s*/i },
    { key: "heartNotes", pattern: /^(?:notes?\s+(?:de\s+)?c[oœ]ur|heart\s+notes?)\s*[:\-–]?\s*/i },
    { key: "baseNotes", pattern: /^(?:notes?\s+(?:de\s+)?fond|base\s+notes?)\s*[:\-–]?\s*/i },
  ];
  const result = { topNotes: [], heartNotes: [], baseNotes: [] };

  for (let index = 0; index < lines.length; index += 1) {
    const section = labels.find(({ pattern }) => pattern.test(lines[index]));
    if (!section) continue;

    const value = lines[index].replace(section.pattern, "").trim();
    const chunks = value ? [value] : [];
    let next = index + 1;
    while (next < lines.length && !labels.some(({ pattern }) => pattern.test(lines[next]))) {
      const previous = chunks[chunks.length - 1] ?? "";
      if (!previous || /(?:\bde|\bd['’]|\bdu|\bdes|\bet|,|\bthe|\bof|\band)$/i.test(previous)) {
        chunks.push(lines[next]);
        next += 1;
      }
      break;
    }

    result[section.key] = chunks
      .join(" ")
      .split(/[,;•·]+/)
      .map((note) => note.replace(/^[\s:–—-]+|[\s:.,;–—-]+$/g, "").trim())
      .filter((note) => note && note.length <= 80 && !/^(?:famille olfactive|olfactory family|conseils? d['’]utilisation)\b/i.test(note))
      .slice(0, 12);
  }

  return result;
}

const manualEnrichments = {
  "ferragamo-signorina-eleganza-edp": {
    description: "<p>Le pamplemousse et la poire apportent un départ lumineux, suivi d’un cœur d’osmanthus et d’amande poudrée. Le patchouli et l’accord de cuir blanc donnent une finition élégante.</p>",
    topNotes: ["Pamplemousse", "Poire"], heartNotes: ["Osmanthus", "Amande poudrée"], baseNotes: ["Patchouli", "Cuir blanc"],
  },
  "versace-crystal-noir-parfum": {
    description: "<p>Cardamome, poivre et gingembre ouvrent cette composition florale orientale. Gardénia, pivoine et fleur d’oranger reposent sur un fond chaud d’ambre, de santal et de musc.</p>",
    topNotes: ["Cardamome", "Poivre", "Gingembre"], heartNotes: ["Gardénia", "Pivoine", "Fleur d’oranger"], baseNotes: ["Ambre", "Bois de santal", "Musc"],
  },
  "ferragamo-amo-flowerful-edt": {
    description: "<p>La fleur de yuzu, le cassis et un accord amer italien lancent un bouquet de pivoine, jasmin et fleur de prunier. Vanille, bois blonds et musc prolongent son sillage floral et fruité.</p>",
    topNotes: ["Fleur de yuzu", "Cassis", "Accord amer italien"], heartNotes: ["Pivoine", "Jasmin", "Fleur de prunier"], baseNotes: ["Vanille", "Bois blonds", "Musc"],
  },
  "versace-bright-crystal-edt": {
    slug: "versace-versus-woman-edt",
    description: "<p>Un départ fruité de kumquat, carambole et citron mène à un cœur de fleur d’oranger, stéphanotis et rose. Le musc, le patchouli et l’ambrette composent le fond.</p>",
    topNotes: ["Kumquat", "Carambole", "Citron"], heartNotes: ["Fleur d’oranger", "Stéphanotis", "Rose centifolia"], baseNotes: ["Musc", "Patchouli", "Ambrette"],
  },
  "tom-ford-signature-cafe-rose-edp": {
    description: "<p>Café Rose associe l’essence et l’absolu de rose à un café sombre. L’ylang-ylang apporte une facette florale, tandis que coriandre, cardamome, patchouli, encens et santal ajoutent une chaleur épicée.</p>",
    topNotes: [], heartNotes: [], baseNotes: [],
  },
  "paco-rabanne-one-million-gold-edp-intense": {
    description: "<p>La mandarine et la cardamome donnent une ouverture éclatante. Le santal apporte une profondeur crémeuse, prolongée par la cannelle et le cèdre dans un sillage boisé et épicé.</p>",
    topNotes: ["Mandarine", "Cardamome"], heartNotes: ["Bois de santal"], baseNotes: ["Cannelle", "Cèdre"],
  },
  "viktor-rolf-good-fortune-intense-edp": {
    description: "<p>Cette interprétation intense s’ouvre sur l’encens, révèle un cœur de jasmin et s’achève sur une vanille enveloppante.</p>",
    topNotes: ["Encens"], heartNotes: ["Jasmin"], baseNotes: ["Vanille"],
  },
  "issey-miyake-leau-dissey-solar-lavender-edt-intense": {
    description: "<p>La fraîcheur aquatique rencontre la lavande ensoleillée de Provence. Le poivre de Sichuan apporte une nuance épicée, avant un fond chaleureux de cèdre.</p>",
    topNotes: ["Poivre de Sichuan"], heartNotes: ["Lavande de Provence"], baseNotes: ["Cèdre"],
  },
  "issey-miyake-solar-violet-edt-intense": {
    description: "<p>Une fragrance florale et fruitée où la sensation d’eau fraîche et de brise printanière accompagne une violette réchauffée par les premiers rayons du soleil.</p>",
    topNotes: [], heartNotes: ["Violette"], baseNotes: [],
  },
  "jimmy-choo-jimmy-choo-edt": {
    description: "<p>Un accord vert ouvre cette fragrance florale et fruitée. La rose thé et l’orchidée tigre forment le cœur, sur un fond de bois vibrants et de cèdre.</p>",
    topNotes: ["Accord vert"], heartNotes: ["Rose thé", "Orchidée tigre"], baseNotes: ["Bois vibrants", "Cèdre"],
  },
  "bvlgari-omnia-amethyste-eau-de-toilette": {
    description: "<p>Inspirée des reflets de l’améthyste, cette fragrance florale associe la douceur veloutée de l’iris à la rose et à l’héliotrope, sur des accents boisés, de pêche rouge et de patchouli.</p>",
    topNotes: [], heartNotes: ["Iris", "Rose absolue", "Héliotrope"], baseNotes: ["Bois solaire", "Pêche rouge", "Patchouli"],
  },
  "paco-rabanne-olympea-flora-edp": {
    description: "<p>Un accord sorbet de cassis et de poivre rose ouvre un bouquet de rose et de pivoine. La vanille salée, le patchouli et le bois de cachemire composent un fond enveloppant.</p>",
    topNotes: ["Sorbet de cassis", "Poivre rose"], heartNotes: ["Rose", "Pivoine"], baseNotes: ["Vanille", "Patchouli", "Bois de cachemire", "Sel"],
  },
};

// Marionnaud has a duplicate Omnia Amethyste handle whose description is empty.
// Keep both retailer variants usable while sharing the product's sourced copy.
manualEnrichments["bvlgari-omnia-amethyste-eau-de-toilette-1"] =
  manualEnrichments["bvlgari-omnia-amethyste-eau-de-toilette"];

const requestedProductOrder = [
  "guerlain-cruel-gardenia",
  "bleu-de-chanel-eau-de-parfum",
  "stronger-with-you-absolutely",
  "ysl-myslf-le-parfum",
  "nishane-ani-extrait",
  "louis-vuitton-imagination",
  "givenchy-linterdit-eau-de-parfum",
  "giardini-di-toscana-bianco-latte",
  "libre-intense-edp",
  "kayali-vanilla-28",
  "kayali-lovefest-burning-cherry-48",
];
const requestedProductRank = new Map(requestedProductOrder.map((slug, index) => [slug, index]));

function categoryLabels(product) {
  const tags = (product.tags ?? []).map((tag) => String(tag).trim());
  const labels = [];
  const add = (label) => { if (label && !labels.includes(label)) labels.push(label); };

  for (const tag of tags) {
    if (!fragranceCategory.test(tag)) continue;
    const normalized = tag.toUpperCase();
    if (/^PARFUM\s+FEMME$|^PARFUM F[ÉE]MININ$/.test(normalized)) { add("Parfum Femme"); add("Femmes"); }
    else if (/^PARFUM\s+HOMME$|^PARFUM MASCULIN$/.test(normalized)) { add("Parfum Homme"); add("Hommes"); }
    else if (/^PARFUM\s+MIXTE$|^PARFUM\s+UNISEX(?:E)?$/.test(normalized)) { add("Parfum Mixte"); add("Unisexe"); }
    else if (/^EAU DE PARFUM/.test(normalized)) add("Eau de Parfum");
    else if (/^EAU DE TOILETTE/.test(normalized)) add("Eau de Toilette");
    else if (/^EAU DE COLOGNE|^COLOGNE/.test(normalized)) add("Eau de Cologne");
    else if (/^EXTRAIT/.test(normalized)) add("Extrait de Parfum");
    else if (/^PARFUM/.test(normalized)) add("Parfum");
  }

  const title = String(product.title ?? "");
  if (/\b(?:pour femme|femme|women|for her)\b/i.test(title)) { add("Parfum Femme"); add("Femmes"); }
  if (/\b(?:pour homme|homme|men|for him)\b/i.test(title)) { add("Parfum Homme"); add("Hommes"); }
  if (/\beau de parfum\b/i.test(title)) add("Eau de Parfum");
  if (/\b(?:eau de toilette|edt)\b/i.test(title)) add("Eau de Toilette");
  if (/\b(?:extrait de parfum|parfum intense|elixir|elixir de parfum)\b/i.test(title)) add("Parfum");
  if (labels.length === 0) add("Parfum");
  return labels;
}

function slugify(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function normalize(product) {
  const variants = (product.variants ?? []).map((variant) => ({
    id: String(variant.id),
    title: variant.title,
    size: variant.option1 ?? variant.title ?? null,
    price: toNumber(variant.price),
    compareAtPrice: variant.compare_at_price ? toNumber(variant.compare_at_price) : null,
    available: Boolean(variant.available),
    sku: variant.sku || null,
    barcode: variant.barcode || null,
    options: [variant.option1, variant.option2, variant.option3].filter(Boolean),
  }));
  const pricedVariants = variants.filter((variant) => variant.price > 0);
  const availableVariants = pricedVariants.filter((variant) => variant.available);
  const startingVariant = [...(availableVariants.length ? availableVariants : pricedVariants)]
    .sort((a, b) => a.price - b.price)[0];
  const images = (product.images ?? []).map((image) => typeof image === "string" ? image : image.src).filter(Boolean);
  const hostedImages = images.map((url) => cloudinaryMap[url] ?? url);
  const brand = inferBrand(product);
  const categories = categoryLabels(product);
  const productId = String(product.id);
  const sourceTags = (product.tags ?? []).map((tag) => String(tag));
  const available = availableVariants.length > 0;
  const enrichment = manualEnrichments[product.handle] ?? {};
  const normalizedSlug = enrichment.slug ?? String(product.handle || `${slugify(brand)}-${productId}`);
  const sourceHandle = String(product.handle || normalizedSlug);
  const sourceUrl = new URL(`/products/${encodeURIComponent(sourceHandle)}`, "https://marionnaud.ma").toString();
  const sourceDescription = descriptionFromHtml(product.body_html);
  const description = sourceDescription || enrichment.description || `<p>La fiche Marionnaud Maroc ne fournit pas de description détaillée pour ce produit. <a href="${sourceUrl}">Consultez la fiche source</a> pour les informations disponibles.</p>`;
  const extractedNotes = extractNotes(product.body_html);

  return {
    id: `marionnaud-${productId}`,
    sourceProductId: productId,
    slug: normalizedSlug,
    name: String(product.title ?? "").trim(),
    brand,
    subtitle: categories.join(" · "),
    description,
    price: startingVariant?.price ?? 0,
    compareAtPrice: startingVariant?.compareAtPrice && startingVariant.compareAtPrice > (startingVariant?.price ?? 0)
      ? startingVariant.compareAtPrice
      : null,
    stock: available ? 1 : 0,
    image: hostedImages[0] ?? "/images/odora-bottle-real.png",
    images: hostedImages.length ? hostedImages : ["/images/odora-bottle-real.png"],
    sourceImages: images,
    categoryId: `cat-${slugify(categories[0])}`,
    categoryName: categories[0],
    category: categories[0],
    categories,
    sourceTags,
    variants,
    sourceUrl,
    size: startingVariant?.size || "Taille disponible sur la fiche source",
    topNotes: extractedNotes.topNotes.length ? extractedNotes.topNotes : (enrichment.topNotes ?? []),
    heartNotes: extractedNotes.heartNotes.length ? extractedNotes.heartNotes : (enrichment.heartNotes ?? []),
    baseNotes: extractedNotes.baseNotes.length ? extractedNotes.baseNotes : (enrichment.baseNotes ?? []),
    featured: false,
    active: true,
  };
}

const normalized = catalogSource.map((product) => {
  const normalizedProduct = normalize(product);
  return { ...normalizedProduct, featured: requestedProductRank.has(normalizedProduct.slug) };
});
const existingPerfumes = oldCatalog.filter((product) => String(product.id).startsWith("perfume-"));
const sourceKeys = new Set(normalized.flatMap((product) => [
  product.slug.toLowerCase(),
  product.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
  `${product.brand} ${product.name}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
]));
const legacySourceMatches = new Map([
  ["perfume-stronger-with-you-absolutely", "stronger-with-you-absolutely"],
  ["perfume-myslf-noir", "ysl-myslf-le-parfum"],
  ["perfume-givenchy-linterdit", "givenchy-linterdit-edp"],
  ["perfume-ysl-libre-intense", "libre-intense-edp"],
]);
const sourceHandles = new Set(normalized.map((product) => product.slug));

const carryForward = existingPerfumes
  .filter((product) => {
    if (sourceHandles.has(legacySourceMatches.get(product.id))) return false;
    const normalizedName = `${product.brand ?? ""} ${product.name}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const normalizedTitle = product.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const byTitle = [...sourceKeys].some((key) => key === normalizedName || key === normalizedTitle);
    const byHandle = [...sourceKeys].some((key) => key === product.slug.toLowerCase());
    return !byTitle && !byHandle;
  })
  .map((product) => ({
    ...product,
    featured: requestedProductRank.has(product.slug),
    brand: product.brand ?? null,
    sourceProductId: null,
    sourceUrl: product.sourceUrl ?? null,
    categories: product.categories ?? (product.categoryName ? [product.categoryName] : []),
    sourceTags: product.sourceTags ?? [],
    sourceImages: product.sourceImages ?? product.images,
    variants: product.variants ?? [],
  }));

const categories = new Map();
for (const category of normalized.flatMap((product) => product.categories)) {
  const id = `cat-${slugify(category)}`;
  categories.set(id, { id, slug: slugify(category), name: category, image: null, sortOrder: 0, active: true });
}
const catalog = [...normalized, ...carryForward].sort((a, b) =>
  (requestedProductRank.get(a.slug) ?? Number.MAX_SAFE_INTEGER)
  - (requestedProductRank.get(b.slug) ?? Number.MAX_SAFE_INTEGER),
);
const brands = [...new Set(normalized.map((product) => product.brand))].sort((a, b) => a.localeCompare(b));
const missingBrand = normalized.filter((product) => product.brand === "Marque à identifier");
const stats = {
  sourceProducts: catalogSource.length,
  excludedNonFragranceProducts: excludedProducts.length,
  excludedProductSamples: excludedProducts.map((product) => product.title),
  normalizedProducts: normalized.length,
  carriedForwardProducts: carryForward.length,
  totalCatalog: catalog.length,
  brands: brands.length,
  brandsList: brands,
  categories: [...categories.values()].map((category) => category.name).sort(),
  productsWithoutImages: normalized.filter((product) => product.sourceImages.length === 0).length,
  productsWithoutDescriptions: normalized.filter((product) => !product.description).length,
  productsUsingSourceDescriptionFallback: normalized.filter((product) => product.description.includes("ne fournit pas de description détaillée")).length,
  productsWithoutPrice: normalized.filter((product) => product.price <= 0).length,
  productsWithoutBrand: missingBrand.length,
  unassignedBrandSamples: missingBrand.slice(0, 20).map((product) => product.name),
  cloudinaryImagesReady: normalized.reduce((total, product) => total + product.images.filter((url) => url.includes("res.cloudinary.com")).length, 0),
};

const argumentValue = (flag, fallback) => {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] ?? fallback : fallback;
};
const productsOutputPath = argumentValue("--products-out", "data/preview-products.json");
const categoriesOutputPath = argumentValue("--categories-out", "data/preview-categories.json");

if (process.argv.includes("--audit")) {
  console.log(JSON.stringify(stats, null, 2));
} else {
  writeFileSync(productsOutputPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  writeFileSync(categoriesOutputPath, `${JSON.stringify([...categories.values()], null, 2)}\n`, "utf8");
  console.log(JSON.stringify(stats, null, 2));
}
