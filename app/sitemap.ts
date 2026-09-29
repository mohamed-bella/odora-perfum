import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/db/products";
import { seoGuides } from "@/lib/seo-guides";
import { SITE_URL } from "@/lib/seo";
import { programmaticSeoPages } from "@/lib/programmatic-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const now = new Date();
  const staticPaths = ["/", "/store", "/parfum-maroc", "/parfum-homme-maroc", "/parfum-femme-maroc", "/prix-parfums-maroc", "/authenticity", "/contact"];
  return [
    ...staticPaths.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, lastModified: now, changeFrequency: "weekly" as const, priority: path === "/" ? 1 : 0.8 })),
    ...seoGuides.map((guide) => ({ url: `${SITE_URL}/guides/${guide.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...programmaticSeoPages.map((page) => ({ url: `${SITE_URL}/parfums-maroc/${page.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: page.volume >= 700 ? 0.85 : 0.75 })),
    ...products.map((product) => ({ url: `${SITE_URL}/store/${product.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
