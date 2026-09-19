import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | ODORA Parfums",
  description:
    "ODORA Parfums privacy policy. How we handle your personal information, secure delivery details, and respect consumer privacy under Moroccan and international standards.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-16">
        <div className="page-shell max-w-3xl">
          <p className="eyebrow text-[#d71920]">Legal & Compliance</p>
          <h1 className="display-title mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-black/60">
            Last revised: September 2026 · ODORA Parfums (Casablanca, Morocco)
          </p>
        </div>
      </section>

      {/* Policy Content */}
      <section className="py-12 sm:py-16">
        <div className="page-shell max-w-3xl space-y-10 text-xs sm:text-sm text-black/75 leading-relaxed">
          
          {/* Introduction */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">1. Overview and Commitment</h2>
            <p>
              ODORA Parfums (&quot;ODORA&quot;, &quot;we&quot;, &quot;our&quot;) values your trust above all. We are dedicated to providing 100% original, luxury fragrances through direct stock channels across Morocco. As part of our customer-first model, we treat your personal data with uncompromising confidentiality and security.
            </p>
            <p>
              This Privacy Policy explains how your information is collected, utilized, and guarded when visiting{" "}
              <Link href="/" className="font-semibold text-black underline">parfumodora.com</Link> or ordering products from our catalogue.
            </p>
          </div>

          {/* Data Collected */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">2. Information We Collect</h2>
            <p>
              We only collect data strictly necessary to fulfill your fragrance order, verify authenticity requests, and coordinate delivery:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Order & Delivery Data:</strong> Your full name, delivery address, city, and mobile / WhatsApp telephone number required by our courier partner to deliver your parcel.
              </li>
              <li>
                <strong>Communication Records:</strong> Correspondence submitted via our contact forms, perfume request inquiries, or emails directed to <a href="mailto:contact@parfumodora.com" className="font-semibold text-[#d71920]">contact@parfumodora.com</a>.
              </li>
              <li>
                <strong>Technical Diagnostics:</strong> Standard non-identifying server logs (IP address, browser type, page visits) utilized solely for website security, bot mitigation, and anti-reseller abuse prevention.
              </li>
            </ul>
          </div>

          {/* Anti-Reseller & Anti-Hoarding Verification */}
          <div className="rounded-lg border border-black/10 bg-white p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#d71920] font-bold">
              <ShieldCheck className="size-4" />
              <span>Anti-Reseller Verification Notice</span>
            </div>
            <p className="text-xs text-black/70">
              Because ODORA provides genuine stock at fair direct pricing, we actively monitor high-frequency bulk order attempts. Order details may be verified to prevent unauthorized automated bots, black-market hoarding, and predatory reselling.
            </p>
          </div>

          {/* How We Use Your Data */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">3. How Your Information is Used</h2>
            <p>Your data is processed strictly for the following purposes:</p>
            <div className="grid gap-3 sm:grid-cols-2 pt-2">
              <div className="rounded border border-black/8 bg-white p-4">
                <p className="font-bold text-black flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Order Dispatch
                </p>
                <p className="mt-1 text-xs text-black/60">
                  Coordinating fast door-to-door delivery with local couriers across Moroccan cities.
                </p>
              </div>
              <div className="rounded border border-black/8 bg-white p-4">
                <p className="font-bold text-black flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Customer Support
                </p>
                <p className="mt-1 text-xs text-black/60">
                  Responding to fragrance requests, batch checks, and status updates on WhatsApp.
                </p>
              </div>
            </div>
          </div>

          {/* Never Sold */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">4. No Commercial Sale of Customer Data</h2>
            <p>
              We <strong>never sell, rent, or trade your personal information</strong> to third-party marketing companies, advertisers, or data brokers. Your information is shared only with certified Moroccan logistics couriers solely to complete physical delivery.
            </p>
          </div>

          {/* Security */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">5. Data Security</h2>
            <p>
              We implement industry-standard SSL encryption and secure databases to protect your sensitive records against unauthorized access, loss, or alteration.
            </p>
          </div>

          {/* Your Rights */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">6. Your Rights</h2>
            <p>
              Under applicable data protection legislation (including Moroccan Law No. 09-08), you maintain the right to access, rectify, or request deletion of your personal records at any time.
            </p>
            <p>
              To exercise your rights or ask questions, email us directly at{" "}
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
