"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Menu, X, ShieldCheck, Mail, MessageSquare, Phone } from "lucide-react";

import { CartIndicator } from "@/components/storefront/cart-indicator";
import { RequestPerfumeModal } from "@/components/storefront/request-perfume-modal";

export function Header() {
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgba(0,0,0,0.08)]">
        {/* Top Announcement Bar */}
        <div className="bg-[#111] text-white">
          <div className="page-shell flex h-8 items-center justify-between text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-white/80 overflow-hidden">
            <div className="flex items-center gap-2 truncate">
              <ShieldCheck className="size-3.5 text-[#d71920] shrink-0" />
              <span className="truncate">Stock Direct · Parfums 100% Originaux · Prix Justes</span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-white/70 shrink-0">
              <a
                href="https://wa.me/212705221916"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors font-semibold"
              >
                <MessageSquare className="size-3 text-emerald-400" />
                <span>WhatsApp: 07 05 22 19 16</span>
              </a>
              <span className="text-white/30">|</span>
              <a
                href="mailto:contact@parfumodora.com"
                className="flex items-center gap-1.5 hover:text-white transition-colors lowercase"
              >
                <Mail className="size-3" />
                contact@parfumodora.com
              </a>
              <span className="text-white/30">|</span>
              <span>Livraison 48h partout au Maroc</span>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="page-shell flex h-[68px] items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-8 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0 transition-transform hover:scale-[1.02]"
              aria-label="Accueil ODORA"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789860230/odora-logo_rkadjy.png"
                alt="ODORA PARFUM"
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </Link>

            {/* Desktop Simple Navigation */}
            <nav className="hidden items-center gap-7 text-[11px] font-bold uppercase tracking-[0.16em] lg:flex" aria-label="Navigation principale">
              <Link href="/store" className="text-black/80 hover:text-[#d71920] transition-colors">
                Tous les parfums
              </Link>
              <Link href="/store?category=femmes" className="text-black/80 hover:text-[#d71920] transition-colors">
                Femmes
              </Link>
              <Link href="/store?category=hommes" className="text-black/80 hover:text-[#d71920] transition-colors">
                Hommes
              </Link>
              <Link href="/authenticity" className="text-black/80 hover:text-[#d71920] transition-colors flex items-center gap-1">
                <span>Authenticité</span>
                <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[8px] font-semibold">100%</span>
              </Link>
              <Link href="/contact" className="text-black/80 hover:text-[#d71920] transition-colors">
                Contact
              </Link>
            </nav>
          </div>

          {/* Right Section: CTA Button + Cart + Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Prominent CTA Button: "Demander un parfum" */}
            <button
              type="button"
              onClick={() => setRequestModalOpen(true)}
              className="group flex items-center gap-1.5 sm:gap-2 rounded-full border border-black/15 bg-[#faf8f5] px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black shadow-xs transition-all hover:border-[#d71920] hover:bg-[#d71920] hover:text-white cursor-pointer shrink-0"
            >
              <Sparkles className="size-3.5 text-[#d71920] transition-colors group-hover:text-white shrink-0" />
              <span className="hidden sm:inline">Demander un parfum</span>
              <span className="sm:hidden">Demande</span>
            </button>

            {/* Shopping Cart Indicator */}
            <CartIndicator />

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 text-black lg:hidden cursor-pointer shrink-0"
              aria-label="Ouvrir le menu de navigation"
            >
              {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-black/10 bg-white px-6 py-5 lg:hidden">
            <nav className="flex flex-col gap-4 text-xs font-bold uppercase tracking-[0.16em]">
              <Link
                href="/store"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Tous les parfums
              </Link>
              <Link
                href="/store?category=femmes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Collection Femme
              </Link>
              <Link
                href="/store?category=hommes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Collection Homme
              </Link>
              <Link
                href="/authenticity"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920] flex items-center justify-between"
              >
                <span>Authenticité & Stock Direct</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[9px] text-emerald-800">Garantie</span>
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Nous contacter
              </Link>
            </nav>

            <div className="mt-5 pt-4 border-t border-black/10 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRequestModalOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded bg-[#d71920] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs"
              >
                <Sparkles className="size-4" />
                Demander un parfum
              </button>

              <div className="pt-2 text-center text-xs space-y-2">
                <a
                  href="https://wa.me/212705221916"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 py-2.5 font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  <MessageSquare className="size-4 text-emerald-600" />
                  <span>WhatsApp : 07 05 22 19 16</span>
                </a>
                <a
                  href="tel:+212705221916"
                  className="flex items-center justify-center gap-2 text-[11px] font-semibold text-black/70 hover:text-black"
                >
                  <Phone className="size-3.5 text-black/50" />
                  <span>+212 705 221 916</span>
                </a>
                <a href="mailto:contact@parfumodora.com" className="block text-[11px] text-black/50 hover:text-black">
                  contact@parfumodora.com
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Interactive Request Perfume Modal */}
      <RequestPerfumeModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
      />
    </>
  );
}
