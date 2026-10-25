import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, MessageCircle, Star } from "lucide-react";

import { JsonLd } from "@/components/seo/json-ld";
import { ProductCard } from "@/components/storefront/product-card";
import { getProducts } from "@/lib/db/products";
import { absoluteUrl } from "@/lib/seo";
import { getProgrammaticSeoPage, programmaticSeoPages } from "@/lib/programmatic-seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return programmaticSeoPages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getProgrammaticSeoPage((await params).slug);
  if (!page) return {};
  const path = `/parfums-maroc/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    keywords: [page.keyword, "parfum original maroc", "parfum prix maroc", "livraison parfum maroc"],
    alternates: { canonical: path },
    openGraph: { title: page.title, description: page.description, url: path, locale: "fr_MA", type: "article" },
  };
}

export default async function ProgrammaticSeoPage({ params }: Props) {
  const page = getProgrammaticSeoPage((await params).slug);
  if (!page) notFound();

  const products = await getProducts();
  const terms = page.productTerms.map((term) => term.toLowerCase());
  const matchingProducts = terms.length
    ? products.filter((product) => {
        const haystack = `${product.name} ${product.brand ?? ""} ${product.categoryName ?? ""}`.toLowerCase();
        return terms.some((term) => haystack.includes(term));
      }).slice(0, 8)
    : products.slice(0, 8);
  const related = programmaticSeoPages
    .filter((candidate) => candidate.slug !== page.slug)
    .sort((a, b) => Number(b.intent === page.intent) - Number(a.intent === page.intent) || b.volume - a.volume)
    .slice(0, 6);
  const canonical = absoluteUrl(`/parfums-maroc/${page.slug}`);
  const schemas: Array<Record<string, unknown>> = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Guides parfums Maroc", item: absoluteUrl("/parfums-maroc/parfum-maroc") },
        { "@type": "ListItem", position: 3, name: page.heading, item: canonical },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: page.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
    },
  ];
  if (matchingProducts.length) {
    schemas.push({
      "@context": "https://schema.org", "@type": "ItemList", name: page.heading,
      itemListElement: matchingProducts.map((product, index) => ({ "@type": "ListItem", position: index + 1, name: product.name, url: absoluteUrl(`/store/${product.slug}`) })),
    });
  }

  return (
    <article className="page-shell py-12 text-white sm:py-20">
      <JsonLd data={schemas} />
      <nav className="text-xs text-white/60" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link> <span aria-hidden> / </span> <Link href="/store">Parfums</Link> <span aria-hidden> / </span> {page.keyword}</nav>
      <header className="mt-8 max-w-4xl">
        <p className="eyebrow">Guide d’achat · Maroc</p>
        <h1 className="display-title mt-4 text-4xl leading-tight sm:text-6xl">{page.heading}</h1>
        <p className="mt-6 max-w-3xl text-base leading-8 text-white/70">{page.intro}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm"><span className="inline-flex items-center gap-1.5 font-bold text-[#8b1e24]"><Star className="size-4 fill-current" /> 4,9/5</span><span className="text-black/55">Plus de 400 avis de notre communauté Instagram</span></div>
      </header>

      <section className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-6 text-black sm:p-8"><CheckCircle2 className="size-6 text-[#8b1e24]" /><h2 className="mt-4 text-xl font-bold">Comment choisir</h2><p className="mt-3 text-sm leading-7 text-black/60">{page.buyingAdvice}</p></div>
        <div className="rounded-2xl border border-black/10 bg-white p-6 text-black sm:p-8"><CheckCircle2 className="size-6 text-[#8b1e24]" /><h2 className="mt-4 text-xl font-bold">Comprendre le prix au Maroc</h2><p className="mt-3 text-sm leading-7 text-black/60">{page.priceAdvice}</p></div>
      </section>

      {matchingProducts.length ? (
        <section className="mt-16" aria-labelledby="matching-products"><div className="flex items-end justify-between gap-4"><div><p className="eyebrow">Catalogue ODORA</p><h2 id="matching-products" className="mt-2 text-2xl font-bold">Parfums à découvrir</h2></div><Link href="/store" className="inline-flex items-center gap-1 text-xs font-bold text-[#8b1e24]">Toute la collection <ArrowRight className="size-4" /></Link></div><div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{matchingProducts.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 2} />)}</div></section>
      ) : (
        <section className="mt-16 rounded-2xl bg-[#f5f1ed] p-7 sm:p-10"><h2 className="text-2xl font-bold">Cette référence n’est pas affichée actuellement</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">Envoyez le nom complet, le volume ou une photo. Notre équipe vérifiera la disponibilité et le prix au Maroc.</p><Link href="/contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8b1e24] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white"><MessageCircle className="size-4" /> Demander ce parfum</Link></section>
      )}

      <section className="mt-16 max-w-4xl" aria-labelledby="faq-title"><p className="eyebrow">Questions fréquentes</p><h2 id="faq-title" className="mt-2 text-2xl font-bold">Informations utiles</h2><div className="mt-6 divide-y divide-white/15 border-y border-white/20">{page.faq.map((item) => <details key={item.question} className="group py-5"><summary className="cursor-pointer list-none font-semibold">{item.question}</summary><p className="mt-3 pr-8 text-sm leading-7 text-white/70">{item.answer}</p></details>)}</div></section>

      <aside className="mt-16 border-t border-white/20 pt-9"><h2 className="text-lg font-bold">Guides associés</h2><div className="mt-4 flex flex-wrap gap-2">{related.map((item) => <Link key={item.slug} href={`/parfums-maroc/${item.slug}`} className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white/90 hover:border-white hover:text-white">{item.keyword}</Link>)}</div></aside>
    </article>
  );
}
