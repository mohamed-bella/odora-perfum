"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Menu, X, ShieldCheck, Mail, MessageSquare, Phone } from "lucide-react";

import { CartIndicator } from "@/components/storefront/cart-indicator";
import { RequestPerfumeModal } from "@/components/storefront/request-perfume-modal";
import { ODORA_PHONE_DISPLAY, ODORA_PHONE_NATIONAL, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

export function Header() {
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#7f1d1d] text-white shadow-[0_4px_18px_rgba(76,5,25,0.2)]">
        {/* Top Announcement Bar */}
        <div className="bg-[#5b1118] text-white">
          <div className="page-shell flex h-8 items-center justify-between text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-white/80 overflow-hidden">
            <div className="flex items-center gap-2 truncate">
              <ShieldCheck className="size-3.5 text-[#d71920] shrink-0" />
              <span className="truncate">Stock Direct · Parfums 100% Originaux · Prix Justes</span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-white/70 shrink-0">
              <a
                href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors font-semibold"
              >
                <MessageSquare className="size-3 text-emerald-400" />
                <span>WhatsApp: {ODORA_PHONE_NATIONAL}</span>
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
        <div className="page-shell flex min-h-[68px] items-center justify-between gap-2 py-2 sm:gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-8 min-w-0">
            <Link
              href="/"
              className="flex shrink-0 items-center rounded-lg bg-white p-1 shadow-sm ring-1 ring-white/30 transition-transform hover:scale-[1.02]"
              aria-label="Accueil ODORA"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789860230/odora-logo_rkadjy.png"
                alt="ODORA PARFUM"
                className="h-9 w-auto object-contain sm:h-11"
              />
            </Link>

            {/* Desktop Simple Navigation */}
            <nav className="hidden items-center gap-6 text-[11px] font-bold uppercase tracking-[0.14em] lg:flex xl:gap-7" aria-label="Navigation principale">
              <Link href="/store" className="text-white/90 hover:text-white transition-colors">
                Tous les parfums
              </Link>
              <Link href="/store?category=femmes" className="text-white/90 hover:text-white transition-colors">
                Femmes
              </Link>
              <Link href="/store?category=hommes" className="text-white/90 hover:text-white transition-colors">
                Hommes
              </Link>
              <Link href="/authenticity" className="flex items-center gap-1 text-white/90 hover:text-white transition-colors">
                <span>Authenticité</span>
                <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[8px] font-semibold text-emerald-800">100%</span>
              </Link>
              <Link href="/contact" className="text-white/90 hover:text-white transition-colors">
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
              className="group flex min-h-10 items-center gap-1.5 rounded-full border border-white/70 bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#7f1d1d] shadow-sm transition-all hover:border-[#fbe7e9] hover:bg-[#fbe7e9] hover:text-[#5b1118] sm:gap-2 sm:px-4 sm:text-xs sm:tracking-wider"
            >
              <Sparkles className="size-3.5 shrink-0 text-[#8b1e24] transition-colors group-hover:text-[#5b1118]" />
              <span className="hidden sm:inline">Demander un parfum</span>
              <span className="sm:hidden">Demande</span>
            </button>

            {/* Shopping Cart Indicator */}
            <CartIndicator />

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="grid size-10 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/10 lg:hidden"
              aria-label={mobileMenuOpen ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="border-t border-white/15 bg-[#6f171e] px-4 py-5 sm:px-6 lg:hidden">
            <nav className="flex flex-col gap-1 text-xs font-bold uppercase tracking-[0.14em]">
              <Link
                href="/store"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-11 rounded-lg px-3 py-3 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                Tous les parfums
              </Link>
              <Link
                href="/store?category=femmes"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-11 rounded-lg px-3 py-3 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                Collection Femme
              </Link>
              <Link
                href="/store?category=hommes"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-11 rounded-lg px-3 py-3 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                Collection Homme
              </Link>
              <Link
                href="/authenticity"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center justify-between rounded-lg px-3 py-3 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span>Authenticité & Stock Direct</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[9px] text-emerald-800">Garantie</span>
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-11 rounded-lg px-3 py-3 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                Nous contacter
              </Link>
            </nav>

            <div className="mt-4 flex flex-col gap-3 border-t border-white/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRequestModalOpen(true);
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white py-3 text-xs font-bold uppercase tracking-wider text-[#7f1d1d] shadow-sm transition-colors hover:bg-[#fbe7e9]"
              >
                <Sparkles className="size-4" />
                Demander un parfum
              </button>

              <div className="pt-2 text-center text-xs space-y-2">
                <a
                  href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-300/50 bg-emerald-500 py-2.5 font-bold text-white shadow-sm transition-colors hover:bg-emerald-600"
                >
                  <MessageSquare className="size-4 text-white" />
                  <span>WhatsApp : {ODORA_PHONE_NATIONAL}</span>
                </a>
                <a
                  href={`tel:+${ODORA_WHATSAPP_NUMBER}`}
                    className="flex min-h-10 items-center justify-center gap-2 text-[11px] font-semibold text-white/80 hover:text-white"
                >
                  <Phone className="size-3.5 text-white/60" />
                  <span>{ODORA_PHONE_DISPLAY}</span>
                </a>
                <a href="mailto:contact@parfumodora.com" className="block py-2 text-[11px] text-white/65 hover:text-white">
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
