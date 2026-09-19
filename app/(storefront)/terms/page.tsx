import type { Metadata } from "next";
import Link from "next/link";
import { Ban, CheckCircle2, Truck, AlertTriangle, Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service & Anti-Reseller Sales Policy | ODORA Parfums",
  description:
    "ODORA Parfums Terms of Service: 100% original fragrances, direct stock guarantee, fair pricing, and strict anti-reseller protection across Morocco.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-16">
        <div className="page-shell max-w-3xl">
          <p className="eyebrow text-[#d71920]">Consumer Rights & Sales Terms</p>
          <h1 className="display-title mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Terms of Service & Sales Policy
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-black/60">
            Last revised: September 2026 · Governing ODORA Parfums Sales & Direct Stock Distribution
          </p>
        </div>
      </section>

      {/* Main Terms Body */}
      <section className="py-12 sm:py-16">
        <div className="page-shell max-w-3xl space-y-10 text-xs sm:text-sm text-black/75 leading-relaxed">

          {/* Section 1: Business Identity & Direct Stock Promise */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black flex items-center gap-2">
              <Scale className="size-5 text-[#d71920]" />
              1. Business Model & Authenticity Guarantee
            </h2>
            <p>
              ODORA Parfums (&quot;ODORA&quot;) is a specialized fragrance purveyor based in Casablanca, Morocco. We procure 100% original, luxury flacons directly from verified European distributors and certified manufacturing houses.
            </p>
            <div className="rounded-lg border border-black/10 bg-white p-4 space-y-2">
              <p className="font-semibold text-black flex items-center gap-2 text-xs">
                <CheckCircle2 className="size-4 text-emerald-600" />
                Direct Stock Authenticity Guarantee
              </p>
              <p className="text-xs text-black/65">
                Every bottle sold through ODORA is guaranteed 100% authentic, unadulterated, and sealed with original manufacturer cellophane. Each flacon carries its verifiable manufacturer batch code matching the outer packaging.
              </p>
            </div>
          </div>

          {/* Section 2: Strict Anti-Reseller Policy (User's core requirement) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#d71920]">
              <Ban className="size-5" />
              <h2 className="font-sans text-xl font-bold text-black">
                2. Strict Anti-Reseller & Consumer Protection Policy
              </h2>
            </div>
            <p>
              ODORA operates to deliver world-class perfumery directly to private fragrance enthusiasts at fair, direct-from-stock prices. We reject the predatory retail practice of middleman price gouging.
            </p>
            
            <div className="rounded-xl border-2 border-[#d71920]/20 bg-red-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d71920]">
                <AlertTriangle className="size-4" />
                Resale Prohibition & Quantity Caps
              </div>
              <ul className="list-disc pl-5 space-y-2 text-xs text-black/80">
                <li>
                  <strong>Personal Consumption Only:</strong> All products purchased through ODORA are strictly for personal use or gifting. Commercial resale, third-party store reselling, social media flipping, and unauthorized decanting for trade are expressly forbidden.
                </li>
                <li>
                  <strong>Household Order Limits:</strong> To prevent scalpers from exhausting inventory, ODORA enforces purchase volume limits (maximum 2 to 3 units of the same fragrance reference per household/phone number).
                </li>
                <li>
                  <strong>Order Cancellation Rights:</strong> ODORA reserves the absolute right to cancel and refund any order suspected of commercial intent, automated scraper bots, or bulk resale arbitrage.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 3: Honest Direct Pricing */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">3. Transparent Direct Pricing</h2>
            <p>
              Prices listed on <Link href="/store" className="font-semibold text-black underline">parfumodora.com</Link> are quoted in Moroccan Dirhams (MAD) inclusive of applicable taxes. Because we hold direct supplier relationships and manage lean direct-to-consumer logistics, we pass maximum value to our private clients without traditional boutique markups.
            </p>
          </div>

          {/* Section 4: Cash on Delivery & Order Fulfillment */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black flex items-center gap-2">
              <Truck className="size-5 text-[#d71920]" />
              4. Orders, Delivery & Cash on Delivery (COD)
            </h2>
            <p>
              We provide express delivery across all Moroccan cities (including Casablanca, Rabat, Marrakech, Tangier, Fes, Meknes, Agadir, Oujda):
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Delivery Timelines:</strong> 24 hours within Casablanca and Rabat; 48 hours for other Moroccan regions.
              </li>
              <li>
                <strong>Cash on Delivery (COD):</strong> Payment is collected directly in cash by our verified courier upon delivery.
              </li>
              <li>
                <strong>Free Delivery:</strong> Orders exceeding 700 MAD qualify for complimentary door-to-door delivery.
              </li>
            </ul>
          </div>

          {/* Section 5: Inspection & Returns */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">5. Inspection on Delivery & Return Terms</h2>
            <p>
              We want you to have total confidence in your purchase:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Visual Inspection:</strong> You may inspect the outer package and seal in the presence of the courier before completing payment.
              </li>
              <li>
                <strong>Damaged or Incorrect Items:</strong> If a bottle arrives damaged or does not match your ordered fragrance, refuse the delivery or notify our support team immediately at <a href="mailto:contact@parfumodora.com" className="font-semibold text-[#d71920]">contact@parfumodora.com</a> within 48 hours.
              </li>
              <li>
                <strong>Hygiene & Sealed Packaging:</strong> For health, safety, and authenticity reasons, opened or sprayed perfume bottles cannot be returned once the manufacturer seal is broken.
              </li>
            </ul>
          </div>

          {/* Section 6: Inquiries & Contact */}
          <div className="space-y-3 border-t border-black/10 pt-6">
            <h2 className="font-sans text-xl font-bold text-black">6. Official Contact & Support</h2>
            <p>
              For any questions regarding these Terms, authenticity checks, or order assistance:
            </p>
            <div className="rounded-lg border border-black/10 bg-white p-4 text-xs space-y-1.5">
              <p><strong>ODORA Parfums</strong></p>
              <p>Email: <a href="mailto:contact@parfumodora.com" className="text-[#d71920] underline">contact@parfumodora.com</a></p>
              <p>WhatsApp Concierge: +212 600 000 000</p>
              <p>Location: Casablanca, Morocco</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
