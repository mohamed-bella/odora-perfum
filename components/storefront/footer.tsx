"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck, MapPin, Phone, MessageSquare, CheckCircle2 } from "lucide-react";

export function Footer() {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  }

  return (
    <footer className="border-t border-black/10 bg-[#f7f7f7] text-[#151515]">
      {/* Newsletter / Direct Access Banner */}
      <div className="bg-[#111] text-white">
        <div className="page-shell flex flex-col items-center justify-between gap-5 py-8 text-center md:flex-row md:text-left">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] flex items-center justify-center md:justify-start gap-2">
              <ShieldCheck className="size-4 text-[#d71920]" />
              Direct Stock Club
            </p>
            <p className="mt-1 text-xs text-white/60">
              Be notified of rare bottle drops, direct warehouse arrivals, and private client allotments.
            </p>
          </div>

          {subscribed ? (
            <div className="flex items-center gap-2 rounded bg-emerald-950/80 border border-emerald-500/40 px-5 py-3 text-xs text-emerald-300">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Thank you! You are now subscribed to our private fragrance list.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full max-w-md">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
                placeholder="Enter your email address"
                className="h-11 flex-1 bg-white px-4 text-xs text-black outline-none placeholder:text-black/40"
              />
              <button
                type="submit"
                className="h-11 bg-[#d71920] px-6 text-[10px] font-bold uppercase tracking-[0.18em] text-white hover:bg-[#b5141a] transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="page-shell grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-4">
        {/* Brand Column */}
        <div className="space-y-4">
          <Link href="/" className="inline-grid h-14 w-24 place-items-center bg-[#d71920] text-white shadow-xs">
            <span className="display-title text-2xl font-bold tracking-[0.12em]">ODORA</span>
          </Link>
          <p className="max-w-xs text-xs leading-relaxed text-black/60">
            100% original fine fragrances directly from verified European stock at honest prices. Safeguarded from middleman inflation and commercial resellers.
          </p>
          <div className="pt-1 text-[11px] font-medium text-emerald-800 flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            <span>Anti-Reseller Guarantee</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="text-xs leading-8 text-black/60">
          <p className="mb-3 font-bold uppercase tracking-wider text-black">Fragrances</p>
          <Link href="/store" className="block hover:text-[#d71920] transition-colors">All Perfumes</Link>
          <Link href="/store?category=cat-women" className="block hover:text-[#d71920] transition-colors">Women&apos;s Collection</Link>
          <Link href="/store?category=cat-men" className="block hover:text-[#d71920] transition-colors">Men&apos;s Collection</Link>
          <Link href="/authenticity" className="block hover:text-[#d71920] transition-colors font-medium text-black/80">Authenticity Guarantee</Link>
          <Link href="/contact" className="block hover:text-[#d71920] transition-colors">Request a Perfume</Link>
        </div>

        {/* Legal & Policies */}
        <div className="text-xs leading-8 text-black/60">
          <p className="mb-3 font-bold uppercase tracking-wider text-black">Legal & Policies</p>
          <Link href="/terms" className="block hover:text-[#d71920] transition-colors">Terms of Service</Link>
          <Link href="/terms" className="block hover:text-[#d71920] transition-colors">Anti-Reseller Sales Policy</Link>
          <Link href="/privacy" className="block hover:text-[#d71920] transition-colors">Privacy Policy</Link>
          <Link href="/cookies" className="block hover:text-[#d71920] transition-colors">Cookie Policy</Link>
          <Link href="/authenticity" className="block hover:text-[#d71920] transition-colors">Direct Stock Standards</Link>
        </div>

        {/* Customer Care & Location */}
        <div className="text-xs leading-7 text-black/60 space-y-3">
          <p className="font-bold uppercase tracking-wider text-black">Customer Concierge</p>
          
          <div className="space-y-1.5">
            <a
              href="mailto:contact@parfumodora.com"
              className="flex items-center gap-2 text-black hover:text-[#d71920] font-semibold transition-colors"
            >
              <Mail className="size-3.5 text-[#d71920]" />
              contact@parfumodora.com
            </a>

            <a
              href="https://wa.me/212600000000"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-emerald-700 hover:text-emerald-800 font-semibold transition-colors"
            >
              <MessageSquare className="size-3.5" />
              WhatsApp: +212 600 000 000
            </a>

            <div className="flex items-center gap-2 text-black/60">
              <Phone className="size-3.5 text-black/40" />
              +212 5 20 00 00 00
            </div>

            <div className="flex items-start gap-2 text-black/60 pt-1">
              <MapPin className="size-3.5 text-black/40 mt-1 shrink-0" />
              <span>Casablanca, Morocco · Cash on Delivery nationwide</span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/admin/login"
              className="text-[10px] text-black/35 hover:text-black transition-colors"
            >
              Admin Access
            </Link>
          </div>
        </div>
      </div>

      {/* Sub-footer */}
      <div className="border-t border-black/10 py-6">
        <div className="page-shell flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.16em] text-black/40">
          <p>© 2026 ODORA Parfums Morocco · All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-black">Privacy</Link>
            <span>·</span>
            <Link href="/cookies" className="hover:text-black">Cookies</Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-black">Terms</Link>
            <span>·</span>
            <Link href="/authenticity" className="hover:text-black">Authenticity</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
