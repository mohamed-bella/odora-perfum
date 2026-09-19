import type { Metadata } from "next";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Ban,
  MessageSquare,
} from "lucide-react";

import { ContactForm } from "@/components/storefront/contact-form";

export const metadata: Metadata = {
  title: "Contact Us & Authenticity Support | ODORA Parfums",
  description:
    "Contact ODORA Parfums at contact@parfumodora.com. Direct manufacturer stock, 100% genuine fragrances, fair consumer pricing, and anti-reseller protection in Morocco.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Hero Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-20">
        <div className="page-shell max-w-4xl text-center">
          <p className="eyebrow text-[#d71920]">Direct Client Concierge</p>
          <h1 className="display-title mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            We are here to assist you.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-black/60 leading-relaxed max-w-2xl mx-auto">
            At ODORA, we supply 100% original fragrances straight from certified European stock directly to private consumers across Morocco at honest prices—shielded from middleman speculation and unauthorized resellers.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <a
              href="mailto:contact@parfumodora.com"
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#fdfbf7] px-4 py-2 font-semibold text-black hover:border-[#d71920] hover:text-[#d71920] transition-colors"
            >
              <Mail className="size-3.5 text-[#d71920]" />
              contact@parfumodora.com
            </a>
            <a
              href="https://wa.me/212600000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <MessageSquare className="size-3.5 text-emerald-600" />
              WhatsApp: +212 600 000 000
            </a>
          </div>
        </div>
      </section>

      {/* Main Content Grid: Direct Stock Guarantee + Form */}
      <section className="py-14 sm:py-20">
        <div className="page-shell grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          
          {/* Left Column: Direct Stock Promise & Anti-Reseller Policy */}
          <div className="space-y-8">
            <div>
              <div className="flex items-center gap-2 text-[#d71920]">
                <ShieldCheck className="size-5" />
                <span className="text-xs font-bold uppercase tracking-[0.2em]">Our Founding Mission</span>
              </div>
              <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-black">
                Direct Stock. Fair Price. Zero Resellers.
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-black/65 leading-relaxed">
                The perfume industry is rife with inflated retail markups, gray-market dilutions, and scalpers who buy out inventory to resell at double the price. ODORA was built to counter this broken ecosystem.
              </p>
            </div>

            {/* Value Pillars */}
            <div className="space-y-4">
              <div className="rounded-lg border border-black/10 bg-white p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-red-50 text-[#d71920]">
                    <CheckCircle className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-black">100% Original Certified Bottles</h3>
                    <p className="mt-1 text-xs text-black/60 leading-relaxed">
                      Every bottle carries verified manufacturer batch codes matching its outer carton. Original cellophane seals remain intact.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-red-50 text-[#d71920]">
                    <Sparkles className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-black">Direct Stock Sourcing</h3>
                    <p className="mt-1 text-xs text-black/60 leading-relaxed">
                      We negotiate directly with certified fragrance suppliers. By cutting out distributor intermediaries, we pass savings directly to you.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-red-50 text-[#d71920]">
                    <Ban className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-black">Strict Anti-Reseller Policy</h3>
                    <p className="mt-1 text-xs text-black/60 leading-relaxed">
                      To ensure true perfume enthusiasts can always access authentic bottles at honest prices, we limit purchase quantities and cancel unauthorized commercial reseller orders.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Contact Details Cards */}
            <div className="rounded-xl border border-black/10 bg-white p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-black/40">Direct Contact Information</h3>
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Official Email</p>
                    <a href="mailto:contact@parfumodora.com" className="text-black/60 hover:text-[#d71920]">
                      contact@parfumodora.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Customer Service</p>
                    <p className="text-black/60">+212 5 20 00 00 00</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Distribution Center</p>
                    <p className="text-black/60">Casablanca, Morocco</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Hours of Operation</p>
                    <p className="text-black/60">Mon – Sat: 09:00 – 19:00</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Contact Form */}
          <div>
            <ContactForm />
          </div>

        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="border-t border-black/10 bg-white py-16">
        <div className="page-shell max-w-4xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d71920]">Transparency First</p>
            <h2 className="mt-1 font-sans text-3xl font-extrabold tracking-tight text-black">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 text-xs">
            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                Are your perfumes 100% original?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                Yes, without exception. Every single flacon is imported directly from official European distributors. You can inspect the packaging, original cellophanes, and check the laser-etched batch code on cosmetic databases upon delivery.
              </p>
            </div>

            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                How do you offer competitive prices?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                Traditional boutiques spend astronomical budgets on luxury boutique leases and middlemen margins. By holding direct supplier contracts and operating a streamlined direct-to-consumer model in Morocco, we eliminate unnecessary markup.
              </p>
            </div>

            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                Why do you prevent resellers?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                When desirable fragrances are offered at fair prices, gray-market resellers attempt to buy out stock in bulk and resell it to consumers at inflated rates. We restrict quantities per customer so our authentic inventory remains accessible to real customers.
              </p>
            </div>

            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                How does Cash on Delivery (COD) work?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                We deliver nationwide across Morocco. You inspect your sealed parcel directly with the courier before paying in cash. No prepayment or credit card risk required.
              </p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-xs text-black/50">
              Need a specific fragrance sourced? Use our{" "}
              <Link href="/store" className="font-semibold text-[#d71920] hover:underline">
                Fragrance Catalogue
              </Link>{" "}
              or send an email to{" "}
              <a href="mailto:contact@parfumodora.com" className="font-semibold text-black underline">
                contact@parfumodora.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
