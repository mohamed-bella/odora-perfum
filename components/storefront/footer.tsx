"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck, MapPin, Phone, MessageSquare, CheckCircle2 } from "lucide-react";
import { ODORA_PHONE_DISPLAY, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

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
    <footer className="w-full border-t border-[#7f1d1d]/15 bg-[#fbf8f2] text-[#241913] overflow-hidden">
      {/* Newsletter / Direct Access Banner */}
      <div className="bg-[#241913] text-white">
        <div className="page-shell flex flex-col items-center justify-between gap-5 py-8 text-center md:flex-row md:text-left">
          <div className="max-w-xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] flex items-center justify-center md:justify-start gap-2">
              <ShieldCheck className="size-4 text-[#f0d797] shrink-0" />
              Club Stock Direct
            </p>
            <p className="mt-1 text-xs text-white/60">
              Soyez informé en avant-première des arrivages rares, réassorts d&apos;entrepôt et allocations privées.
            </p>
          </div>

          {subscribed ? (
            <div className="flex items-center gap-2 rounded bg-emerald-950/80 border border-emerald-500/40 px-4 sm:px-5 py-3 text-xs text-emerald-300 max-w-md w-full">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span className="text-left text-[11px] sm:text-xs">Merci ! Vous êtes maintenant inscrit à notre liste privée de parfums.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col sm:flex-row gap-2 sm:gap-0">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Adresse e-mail"
                placeholder="Entrez votre adresse e-mail"
                className="h-11 min-w-0 flex-1 bg-white px-4 text-xs text-black outline-none placeholder:text-black/40"
              />
              <button
                type="submit"
                className="premium-gold-button h-11 shrink-0 rounded-full px-5 sm:px-6 text-[10px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] cursor-pointer"
              >
                S&apos;inscrire
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="page-shell grid gap-10 py-12 sm:py-14 sm:grid-cols-2 md:grid-cols-4">
        {/* Brand Column */}
        <div className="space-y-4">
          <Link href="/" className="inline-block transition-transform hover:scale-[1.02]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789860230/odora-logo_rkadjy.png"
              alt="ODORA PARFUM"
              className="h-12 sm:h-14 w-auto object-contain"
            />
          </Link>
          <p className="max-w-xs text-xs leading-relaxed text-[#5c4a40]">
            Parfums fins 100% originaux provenant directement des stocks européens vérifiés à prix équitables. Protégés contre les marges intermédiaires et la revente abusive.
          </p>
          <div className="pt-1 text-[11px] font-medium text-emerald-800 flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 shrink-0" />
            <span>Garantie Anti-Revendeurs</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="text-xs leading-8 text-[#5c4a40]">
          <p className="mb-3 font-bold uppercase tracking-wider text-[#241913]">Parfums</p>
          <Link href="/store" className="block hover:text-[#7f1d1d] transition-colors">Tous les parfums</Link>
          <Link href="/store?category=femmes" className="block hover:text-[#7f1d1d] transition-colors">Collection Femme</Link>
          <Link href="/store?category=hommes" className="block hover:text-[#7f1d1d] transition-colors">Collection Homme</Link>
          <Link href="/authenticity" className="block hover:text-[#7f1d1d] transition-colors font-medium text-[#3b2a22]">Garantie d&apos;authenticité</Link>
          <Link href="/contact" className="block hover:text-[#7f1d1d] transition-colors">Demander un parfum</Link>
        </div>

        {/* Legal & Policies */}
        <div className="text-xs leading-8 text-[#5c4a40]">
          <p className="mb-3 font-bold uppercase tracking-wider text-[#241913]">Mentions & Politiques</p>
          <Link href="/terms" className="block hover:text-[#7f1d1d] transition-colors">Conditions Générales de Vente</Link>
          <Link href="/terms" className="block hover:text-[#7f1d1d] transition-colors">Politique Anti-Revendeurs</Link>
          <Link href="/privacy" className="block hover:text-[#7f1d1d] transition-colors">Politique de Confidentialité</Link>
          <Link href="/cookies" className="block hover:text-[#7f1d1d] transition-colors">Gestion des Cookies</Link>
          <Link href="/authenticity" className="block hover:text-[#7f1d1d] transition-colors">Normes Stock Direct</Link>
        </div>

        {/* Customer Care & Location */}
        <div className="text-xs leading-7 text-[#5c4a40] space-y-3">
          <p className="font-bold uppercase tracking-wider text-[#241913]">Service Clientèle</p>
          
          <div className="space-y-1.5">
            <a
              href="mailto:contact@parfumodora.com"
              className="flex items-center gap-2 text-[#241913] hover:text-[#7f1d1d] font-semibold transition-colors break-all"
            >
              <Mail className="size-3.5 text-[#b78e46] shrink-0" />
              <span>contact@parfumodora.com</span>
            </a>

            <a
              href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-emerald-700 hover:text-emerald-800 font-semibold transition-colors"
            >
              <MessageSquare className="size-3.5 shrink-0" />
              <span>WhatsApp: {ODORA_PHONE_DISPLAY}</span>
            </a>

            <a
              href={`tel:+${ODORA_WHATSAPP_NUMBER}`}
              className="flex items-center gap-2 text-[#59463b] hover:text-[#7f1d1d] font-semibold transition-colors"
            >
              <Phone className="size-3.5 text-[#8d766a] shrink-0" />
              <span>{ODORA_PHONE_DISPLAY}</span>
            </a>

            <div className="flex items-start gap-2 text-[#5c4a40] pt-1">
              <MapPin className="size-3.5 text-[#8d766a] mt-1 shrink-0" />
              <span>Casablanca, Maroc · Paiement à la livraison</span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/admin/login"
              className="text-[10px] text-[#8d766a] hover:text-[#7f1d1d] transition-colors"
            >
              Espace Administrateur
            </Link>
          </div>
        </div>
      </div>

      {/* Sub-footer */}
      <div className="border-t border-[#7f1d1d]/10 py-6 bg-[#f4eee4]">
        <div className="page-shell flex flex-col items-center justify-between gap-4 text-center sm:text-left sm:flex-row text-[11px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#6a5548]">
          <p className="order-2 sm:order-1 text-center sm:text-left">
            © 2026 ODORA Parfums Maroc · Tous droits réservés.
          </p>

          <nav
            aria-label="Informations légales"
            className="order-1 sm:order-2 grid grid-cols-2 gap-x-6 gap-y-2 sm:flex sm:items-center sm:gap-x-4 sm:gap-y-0 text-center sm:text-right w-full sm:w-auto"
          >
            <Link href="/privacy" className="py-1 hover:text-[#7f1d1d] transition-colors font-medium">
              Confidentialité
            </Link>
            <span className="hidden sm:inline text-[#7f1d1d]/30">·</span>
            <Link href="/cookies" className="py-1 hover:text-[#7f1d1d] transition-colors font-medium">
              Cookies
            </Link>
            <span className="hidden sm:inline text-[#7f1d1d]/30">·</span>
            <Link href="/terms" className="py-1 hover:text-[#7f1d1d] transition-colors font-medium">
              Conditions
            </Link>
            <span className="hidden sm:inline text-[#7f1d1d]/30">·</span>
            <Link href="/authenticity" className="py-1 hover:text-[#7f1d1d] transition-colors font-medium">
              Authenticité
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
