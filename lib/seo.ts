export const SITE_URL = "https://parfumodora.com";
export const SITE_NAME = "ODORA Parfums Maroc";

export const coreKeywords = [
  "parfum maroc",
  "parfum prix maroc",
  "parfum homme maroc",
  "parfum femme maroc",
  "parfum original maroc",
  "parfumerie en ligne maroc",
  "livraison parfum maroc",
];

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export function plainText(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
