import { mkdirSync, writeFileSync } from "node:fs";

const origin = "https://marionnaud.ma";
const collectionPath = "/collections/parfum";
const perPage = 250;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/json",
          "user-agent": "ODORA-catalog-import/1.0 (authorized public product catalog import)",
        },
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
      return await response.json();
    } catch (error) {
      if (attempt === 2) throw error;
      await pause(1000 * (attempt + 1));
    }
  }
}

const publicProducts = new Map();
for (let page = 1; ; page += 1) {
  const url = `${origin}${collectionPath}/products.json?limit=${perPage}&page=${page}`;
  const { products } = await getJson(url);
  if (!Array.isArray(products)) throw new Error(`Unexpected Shopify response on page ${page}.`);
  console.log(`Fetched ${collectionPath} page ${page}: ${products.length} records`);
  for (const product of products) publicProducts.set(String(product.id), product);
  if (products.length < perPage) break;
  await pause(700);
}

const perfumes = [...publicProducts.values()];
mkdirSync("data", { recursive: true });
writeFileSync(
  "data/marionnaud-perfumes-source.json",
  `${JSON.stringify(perfumes, null, 2)}\n`,
  "utf8",
);

const byCategory = new Map();
for (const product of perfumes) {
  for (const tag of product.tags ?? []) {
    const normalized = String(tag).trim();
    if (/^(?:PARFUM|EAU DE|EXTRAIT DE PARFUM|COLOGNE)/i.test(normalized)) byCategory.set(normalized, (byCategory.get(normalized) ?? 0) + 1);
  }
}
const stats = {
  collection: `${origin}${collectionPath}`,
  publicCollectionProducts: publicProducts.size,
  perfumeVariants: perfumes.reduce((sum, product) => sum + (product.variants?.length ?? 0), 0),
  fragranceImages: perfumes.reduce((sum, product) => sum + (product.images?.length ?? 0), 0),
  missingImages: perfumes.filter((product) => !product.images?.length).length,
  missingVariants: perfumes.filter((product) => !product.variants?.length).length,
  missingPrices: perfumes.filter((product) => !product.variants?.some((variant) => Number(variant.price) > 0)).length,
  nonMarionnaudBrands: perfumes.filter((product) => product.vendor && product.vendor.toLowerCase() !== "marionnaud maroc").length,
  categoryTags: Object.fromEntries([...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
  source: `${origin}${collectionPath}/products.json`,
  scrapedAt: new Date().toISOString(),
};
writeFileSync("data/marionnaud-scrape-report.json", `${JSON.stringify(stats, null, 2)}\n`, "utf8");
console.log(JSON.stringify(stats, null, 2));
