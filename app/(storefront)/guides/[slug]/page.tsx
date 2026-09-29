import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoContent } from "../../[seo]/page";
import { findSeoPage, seoGuides } from "@/lib/seo-guides";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return seoGuides.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findSeoPage((await params).slug); if (!page) return {};
  return { title: page.title, description: page.description, keywords: [page.keyword, "parfum prix maroc", "parfum original maroc"], alternates: { canonical: `/guides/${page.slug}` }, openGraph: { title: page.title, description: page.description, url: `/guides/${page.slug}`, locale: "fr_MA", type: "article" } };
}
export default async function GuidePage({ params }: Props) { const page = findSeoPage((await params).slug); if (!page || !seoGuides.some((item) => item.slug === page.slug)) notFound(); return <SeoContent page={page} path={`/guides/${page.slug}`} />; }
