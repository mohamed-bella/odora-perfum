"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Menu, X, ShieldCheck, Mail } from "lucide-react";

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
          <div className="page-shell flex h-8 items-center justify-between text-[10px] uppercase tracking-[0.14em] text-white/80">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-[#d71920]" />
              <span>Direct Stock · 100% Original Perfumes · Anti-Reseller Fair Prices</span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-white/70">
              <a
                href="mailto:contact@parfumodora.com"
                className="flex items-center gap-1.5 hover:text-white transition-colors lowercase"
              >
                <Mail className="size-3" />
                contact@parfumodora.com
              </a>
              <span className="text-white/30">|</span>
              <span>Free Delivery in Morocco over 700 MAD</span>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="page-shell flex h-[68px] items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="grid h-[46px] w-[74px] place-items-center bg-[#d71920] text-white shadow-xs transition-transform hover:scale-[1.02]"
              aria-label="ODORA home"
            >
              <span className="display-title text-xl font-bold tracking-[0.12em]">ODORA</span>
            </Link>

            {/* Desktop Simple Navigation */}
            <nav className="hidden items-center gap-7 text-[11px] font-bold uppercase tracking-[0.16em] lg:flex" aria-label="Main navigation">
              <Link href="/store" className="text-black/80 hover:text-[#d71920] transition-colors">
                All Perfumes
              </Link>
              <Link href="/store?category=cat-women" className="text-black/80 hover:text-[#d71920] transition-colors">
                Women
              </Link>
              <Link href="/store?category=cat-men" className="text-black/80 hover:text-[#d71920] transition-colors">
                Men
              </Link>
              <Link href="/authenticity" className="text-black/80 hover:text-[#d71920] transition-colors flex items-center gap-1">
                <span>Authenticity</span>
                <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[8px] font-semibold">100%</span>
              </Link>
              <Link href="/contact" className="text-black/80 hover:text-[#d71920] transition-colors">
                Contact
              </Link>
            </nav>
          </div>

          {/* Right Section: CTA Button + Cart + Mobile Hamburger */}
          <div className="flex items-center gap-3">
            {/* Prominent CTA Button: "Request a Perfume" */}
            <button
              type="button"
              onClick={() => setRequestModalOpen(true)}
              className="group flex items-center gap-2 rounded-full border border-black/15 bg-[#faf8f5] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black shadow-xs transition-all hover:border-[#d71920] hover:bg-[#d71920] hover:text-white cursor-pointer"
            >
              <Sparkles className="size-3.5 text-[#d71920] transition-colors group-hover:text-white" />
              <span>Request a Perfume</span>
            </button>

            {/* Shopping Cart Indicator */}
            <CartIndicator />

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-black lg:hidden cursor-pointer"
              aria-label="Toggle navigation menu"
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
                All Perfumes
              </Link>
              <Link
                href="/store?category=cat-women"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Women&apos;s Collection
              </Link>
              <Link
                href="/store?category=cat-men"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Men&apos;s Collection
              </Link>
              <Link
                href="/authenticity"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920] flex items-center justify-between"
              >
                <span>Authenticity & Direct Stock</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[9px] text-emerald-800">Guaranteed</span>
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-black/80 hover:text-[#d71920]"
              >
                Contact Us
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
                Request a Perfume
              </button>

              <div className="text-center pt-2 text-[11px] text-black/50">
                <a href="mailto:contact@parfumodora.com" className="hover:text-black">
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
