import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Ban, Award, PackageCheck, ThermometerSnowflake, Sparkles, ArrowRight, MessageSquare } from "lucide-react";
import { ODORA_PHONE_NATIONAL, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Garantie 100% Authenticité & Stock Direct | ODORA Parfums",
  description:
    "Découvrez pourquoi ODORA garantit des parfums 100% authentiques avec codes de lot vérifiables, approvisionnement direct et politique anti-revendeur au Maroc.",
};

export default function AuthenticityPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Hero */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-20">
        <div className="page-shell max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="size-4 text-emerald-600" />
            Stock Direct Certifié 100% Original
          </div>
          <h1 className="display-title mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            L'Authenticité Sans Concession.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-black/60 leading-relaxed max-w-2xl mx-auto">
            Dans un marché saturé de contrefaçons et de marges excessives en grands magasins, ODORA vous livre de véritables parfums de luxe directement issus des distributeurs européens officiels, à prix juste et transparent.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/store"
              className="inline-flex items-center gap-2 rounded bg-[#d71920] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-[#b5141a] transition-colors"
            >
              Découvrir les Parfums Authentiques <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded border border-black/15 bg-white px-6 py-3 text-xs font-semibold text-black hover:bg-black/5 transition-colors"
            >
              Contacter le Concierge
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Pillars of Authenticity */}
      <section className="py-16 sm:py-20">
        <div className="page-shell max-w-5xl">
          <div className="text-center mb-12">
            <p className="eyebrow text-[#d71920]">Nos Normes de Stock Direct</p>
            <h2 className="display-title mt-1 text-3xl font-bold sm:text-4xl">
              Comment Nous Protégeons Chaque Flacon
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Pillar 1 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Award className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                1. Approvisionnement Direct Certifié
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Nous collaborons exclusivement avec des maisons de parfumerie et distributeurs européens agréés de premier rang. Nous refusons catégoriquement les intermédiaires douteux et les déstockages invérifiés.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-red-50 text-[#d71920]">
                <PackageCheck className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                2. Codes de Lot (Batch Codes) Vérifiables
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Chaque flacon comporte son numéro de lot gravé au laser sous la bouteille, identique à celui imprimé sur l'emballage. Vous pouvez vérifier la date de fabrication et l'authenticité sur les bases cosmétiques internationales (comme CheckFresh).
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-blue-50 text-blue-700">
                <ThermometerSnowflake className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                3. Conservation Sous Température Contrôlée
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Les molécules de parfum s'altèrent à la chaleur et à la lumière. Notre stock à Casablanca est maintenu sous température régulée constante afin de préserver l'intégrité absolue des notes de tête, de cœur et de fond.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-amber-50 text-amber-700">
                <Ban className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                4. Protection Prix Juste Anti-Revendeurs
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Nous refusons les commandes massives de revendeurs cherchant à spéculer ou gonfler les prix. ODORA est réservé aux passionnés de parfum qui méritent des prix d'origine honnêtes sans intermédiaire.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Batch Code Verification Guide */}
      <section className="border-t border-black/10 bg-white py-16">
        <div className="page-shell max-w-4xl">
          <div className="rounded-2xl border border-black/10 bg-[#faf8f5] p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-2 text-[#d71920]">
              <Sparkles className="size-5" />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">Vérification Étape par Étape</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-black">
              Comment Vérifier Votre Flacon ODORA à Domicile
            </h2>
            <div className="grid gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-lg bg-white p-5 border border-black/8 space-y-2">
                <span className="text-xl font-bold text-[#d71920]">01</span>
                <h4 className="font-bold text-black">Vérifiez le Blister</h4>
                <p className="text-black/60">
                  Le cellophane scellé d'origine et le pliage d'usine doivent être impeccables et intacts.
                </p>
              </div>
              <div className="rounded-lg bg-white p-5 border border-black/8 space-y-2">
                <span className="text-xl font-bold text-[#d71920]">02</span>
                <h4 className="font-bold text-black">Concordance du Code</h4>
                <p className="text-black/60">
                  Repérez le code de 4 à 6 caractères gravé sous le flacon et comparez-le à celui imprimé sous la boîte.
                </p>
              </div>
              <div className="rounded-lg bg-white p-5 border border-black/8 space-y-2">
                <span className="text-xl font-bold text-[#d71920]">03</span>
                <h4 className="font-bold text-black">Inspection à la Livraison</h4>
                <p className="text-black/60">
                  Inspectez votre colis directement en présence de notre livreur avant de régler en espèces.
                </p>
              </div>
            </div>

            <div className="border-t border-black/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-black/60">
              <span>Une question sur un lot de parfum spécifique ?</span>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="size-3.5 text-emerald-600" />
                  <span>WhatsApp : {ODORA_PHONE_NATIONAL}</span>
                </a>
                <a href="mailto:contact@parfumodora.com" className="font-semibold text-black underline hover:text-[#d71920]">
                  contact@parfumodora.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
