import type { Metadata } from "next";
import { CheckCircle2, Sliders, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Cookie Policy | ODORA Parfums",
  description:
    "ODORA Parfums Cookie Policy. Learn about essential cookies, session storage, and how we protect your browsing experience with minimal, privacy-first tracking.",
};

export default function CookiesPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-16">
        <div className="page-shell max-w-3xl">
          <p className="eyebrow text-[#d71920]">Transparency & Tracking</p>
          <h1 className="display-title mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Cookie Policy
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-black/60">
            Last revised: September 2026 · ODORA Parfums
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 sm:py-16">
        <div className="page-shell max-w-3xl space-y-10 text-xs sm:text-sm text-black/75 leading-relaxed">
          
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">1. What are Cookies?</h2>
            <p>
              Cookies are small alphanumeric files placed on your browser or device when accessing websites. They allow web platforms to remember your preferences (such as items added to your shopping cart), enable secure transactions, and maintain session continuity.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">2. Cookies We Utilize</h2>
            <p>
              ODORA operates on a clean, privacy-conscious philosophy. We do not use intrusive ad-tech tracking networks or invasive behavioral tracking. We only deploy:
            </p>

            <div className="space-y-3 pt-2">
              <div className="rounded-lg border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2 font-bold text-black">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  <span>Strictly Essential & Operational Cookies</span>
                </div>
                <p className="mt-1.5 text-xs text-black/65">
                  Required for our website to operate properly. These preserve your shopping cart state, maintain admin authentication sessions, and defend our infrastructure against automated bot abuse and scalper scraping.
                </p>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2 font-bold text-black">
                  <Sliders className="size-4 text-blue-600" />
                  <span>Preference & Functional Cookies</span>
                </div>
                <p className="mt-1.5 text-xs text-black/65">
                  Remember your browsing selections, filter preferences in our perfume catalogue, and ensure seamless navigation between flacons.
                </p>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2 font-bold text-black">
                  <Shield className="size-4 text-[#d71920]" />
                  <span>Anti-Reseller Security Diagnostics</span>
                </div>
                <p className="mt-1.5 text-xs text-black/65">
                  Protective mechanisms that safeguard our stock from automated purchasing scripts and bulk reseller scraping.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">3. How to Manage or Disable Cookies</h2>
            <p>
              You can control or disable cookies at any time via your browser settings (Chrome, Safari, Firefox, Edge). Please note that disabling essential cookies may impact your ability to add fragrances to your shopping bag or complete an order.
            </p>
          </div>

          <div className="space-y-3 border-t border-black/10 pt-6">
            <h2 className="font-sans text-xl font-bold text-black">4. Questions & Inquiries</h2>
            <p>
              For further clarification about our privacy practices or cookie guidelines, write to us at{" "}
              <a href="mailto:contact@parfumodora.com" className="font-semibold text-[#d71920] underline">
                contact@parfumodora.com
              </a>.
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}
