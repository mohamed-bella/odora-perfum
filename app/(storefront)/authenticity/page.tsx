import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Ban, Award, PackageCheck, ThermometerSnowflake, Sparkles, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "100% Authenticity & Direct Stock Guarantee | ODORA Parfums",
  description:
    "Learn why ODORA Parfums guarantees 100% authentic original fragrances with verifiable batch codes, direct stock sourcing, and anti-reseller pricing in Morocco.",
};

export default function AuthenticityPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Hero */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-20">
        <div className="page-shell max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="size-4 text-emerald-600" />
            100% Original Certified Direct Stock
          </div>
          <h1 className="display-title mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Authenticity Without Compromise.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-black/60 leading-relaxed max-w-2xl mx-auto">
            In a market troubled by counterfeit bottles and exorbitant department store markups, ODORA delivers genuine luxury fragrances directly from certified European distributors at honest, fair prices.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/store"
              className="inline-flex items-center gap-2 rounded bg-[#d71920] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-[#b5141a] transition-colors"
            >
              Shop Authentic Perfumes <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded border border-black/15 bg-white px-6 py-3 text-xs font-semibold text-black hover:bg-black/5 transition-colors"
            >
              Contact Concierge
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Pillars of Authenticity */}
      <section className="py-16 sm:py-20">
        <div className="page-shell max-w-5xl">
          <div className="text-center mb-12">
            <p className="eyebrow text-[#d71920]">Direct Stock Standards</p>
            <h2 className="display-title mt-1 text-3xl font-bold sm:text-4xl">
              How We Protect Every Single Bottle
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Pillar 1 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Award className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                1. Certified Direct Sourcing
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                We contract exclusively with licensed European fragrance houses and certified tier-1 distributors. We do not engage with opaque grey-market jobbers or open clearance lots.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-red-50 text-[#d71920]">
                <PackageCheck className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                2. Verifiable Batch Codes
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Every bottle features its unique factory laser-engraved batch code that matches the outer carton stamp. Customers can verify production date and authenticity via international cosmetic databases (such as CheckFresh).
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-blue-50 text-blue-700">
                <ThermometerSnowflake className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                3. Temperature-Controlled Integrity
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Fragrance molecules degrade when exposed to heat and direct sunlight. Our stock is stored in climate-controlled storage in Casablanca to preserve top, heart, and base notes in pristine factory condition.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="rounded-xl border border-black/10 bg-white p-7 shadow-xs space-y-3">
              <div className="grid size-12 place-items-center rounded-lg bg-amber-50 text-amber-700">
                <Ban className="size-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-black">
                4. Anti-Reseller Fair Price Protection
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                We refuse commercial bulk orders from resellers looking to hoard stock and inflate prices. ODORA exists exclusively for real perfume lovers who deserve honest prices direct from stock.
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
              <span className="text-xs font-bold uppercase tracking-[0.2em]">Step-by-Step Verification</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-black">
              How to Verify Your ODORA Bottle at Home
            </h2>
            <div className="grid gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-lg bg-white p-5 border border-black/8 space-y-2">
                <span className="text-xl font-bold text-[#d71920]">01</span>
                <h4 className="font-bold text-black">Check the Seal</h4>
                <p className="text-black/60">
                  Ensure the original manufacturer cellophane wrap and folded seam are crisp and intact.
                </p>
              </div>
              <div className="rounded-lg bg-white p-5 border border-black/8 space-y-2">
                <span className="text-xl font-bold text-[#d71920]">02</span>
                <h4 className="font-bold text-black">Match the Code</h4>
                <p className="text-black/60">
                  Find the 4-6 digit batch code engraved on the bottom of the bottle and match it with the box.
                </p>
              </div>
              <div className="rounded-lg bg-white p-5 border border-black/8 space-y-2">
                <span className="text-xl font-bold text-[#d71920]">03</span>
                <h4 className="font-bold text-black">Inspect on Delivery</h4>
                <p className="text-black/60">
                  Inspect your parcel directly with our courier partner before completing Cash on Delivery.
                </p>
              </div>
            </div>

            <div className="border-t border-black/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-black/60">
              <span>Have a question about a specific fragrance batch?</span>
              <a href="mailto:contact@parfumodora.com" className="font-semibold text-black underline hover:text-[#d71920]">
                Email contact@parfumodora.com
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
