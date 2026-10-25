import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { findSeoPage, mainSeoPages } from "@/lib/seo-guides";
import { absoluteUrl } from "@/lib/seo";

type Props = { params: Promise<{ seo: string }> };

export function generateStaticParams() { return mainSeoPages.map(({ slug }) => ({ seo: slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findSeoPage((await params).seo);
  if (!page || !mainSeoPages.some((item) => item.slug === page.slug)) return {};
  return { title: page.title, description: page.description, keywords: [page.keyword, "parfum original maroc", "livraison parfum maroc"], alternates: { canonical: `/${page.slug}` }, openGraph: { title: page.title, description: page.description, url: `/${page.slug}`, locale: "fr_MA", type: "article" } };
}

export default async function SeoLandingPage({ params }: Props) {
  const page = findSeoPage((await params).seo);
  if (!page || !mainSeoPages.some((item) => item.slug === page.slug)) notFound();
  return <SeoContent page={page} path={`/${page.slug}`} />;
}

export function SeoContent({ page, path }: { page: NonNullable<ReturnType<typeof findSeoPage>>; path: string }) {
  const faq = page.sections.map((section) => ({ "@type": "Question", name: section.title, acceptedAnswer: { "@type": "Answer", text: section.body } }));
  return (
    <article className="page-shell py-14 text-white sm:py-20">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: page.heading, item: absoluteUrl(path) }] }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq }]} />
      <p className="eyebrow">Guide parfum Maroc</p><h1 className="display-title mt-4 max-w-4xl text-4xl sm:text-6xl">{page.heading}</h1>
      <p className="mt-6 max-w-3xl text-base leading-8 text-white/70">{page.intro}</p>
      <div className="mt-12 grid gap-5 md:grid-cols-3">{page.sections.map((section) => <section key={section.title} className="rounded-2xl border border-black/10 bg-white p-6 text-black shadow-sm"><h2 className="text-lg font-bold">{section.title}</h2><p className="mt-3 text-sm leading-7 text-black/60">{section.body}</p></section>)}</div>
      <div className="mt-12 flex flex-wrap gap-3"><Link href="/store" className="rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#74161c]">Voir les parfums</Link><Link href="/contact" className="rounded-full border border-white/40 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white">Demander un parfum</Link></div>
      <p className="mt-10 text-sm font-semibold text-[#f3b6b9]">4,9/5 · Plus de 400 avis de notre communauté Instagram</p>
    </article>
  );
}
