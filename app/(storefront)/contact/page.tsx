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
import { ODORA_PHONE_DISPLAY, ODORA_PHONE_NATIONAL, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contactez-nous & Support Authenticité | ODORA Parfums",
  description:
    "Contactez ODORA Parfums à contact@parfumodora.com. Stock direct certifié, parfums 100% originaux, prix équitables et protection anti-revendeur au Maroc.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Hero Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-20">
        <div className="page-shell max-w-4xl text-center">
          <p className="eyebrow text-[#d71920]">Concierge & Service Client Direct</p>
          <h1 className="display-title mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Nous sommes à votre écoute.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-black/60 leading-relaxed max-w-2xl mx-auto">
            Chez ODORA, nous proposons des parfums 100% originaux issus directement des stocks distributeurs européens certifiés aux particuliers partout au Maroc, à prix juste — à l'abri de la spéculation et des revendeurs non autorisés.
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
              href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <MessageSquare className="size-3.5 text-emerald-600" />
              WhatsApp : {ODORA_PHONE_DISPLAY}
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
                <span className="text-xs font-bold uppercase tracking-[0.2em]">Notre Mission Fondatrice</span>
              </div>
              <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-black">
                Stock Direct. Prix Juste. Zéro Revendeur.
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-black/65 leading-relaxed">
                L'industrie du parfum souffre de marges excessives en boutique, de circuits parallèles opaques et de revendeurs qui accaparent les stocks pour doubler les prix. ODORA a été créé pour transformer ce modèle.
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
                    <h3 className="text-sm font-bold text-black">Flacons 100% Originaux Certifiés</h3>
                    <p className="mt-1 text-xs text-black/60 leading-relaxed">
                      Chaque bouteille porte un code de lot officiel vérifiable, rigoureusement identique à celui de l'emballage. Le cellophane d'origine demeure scellé et intact.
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
                    <h3 className="text-sm font-bold text-black">Approvisionnement Direct d'Usine</h3>
                    <p className="mt-1 text-xs text-black/60 leading-relaxed">
                      Nous nous approvisionnons directement auprès des dépositaires européens officiels. Sans intermédiaire superflu, les économies vous profitent directement.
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
                    <h3 className="text-sm font-bold text-black">Politique Anti-Revendeurs Stricte</h3>
                    <p className="mt-1 text-xs text-black/60 leading-relaxed">
                      Pour garantir que chaque amateur de parfum puisse accéder à des flacons authentiques à prix équitable, nous plafonnons les quantités par commande et annulons les achats spéculatifs en gros.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Contact Details Cards */}
            <div className="rounded-xl border border-black/10 bg-white p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-black/40">Coordonnées Directes</h3>
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Email Officiel</p>
                    <a href="mailto:contact@parfumodora.com" className="text-black/60 hover:text-[#d71920]">
                      contact@parfumodora.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Service Client & WhatsApp</p>
                    <a href={`tel:+${ODORA_WHATSAPP_NUMBER}`} className="text-black/70 hover:text-black font-medium block">
                      {ODORA_PHONE_DISPLAY}
                    </a>
                    <a href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:text-emerald-800 text-xs font-semibold block mt-0.5">
                      Écrire sur WhatsApp ({ODORA_PHONE_NATIONAL}) →
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Centre de Distribution</p>
                    <p className="text-black/60">Casablanca, Maroc</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="size-4 text-[#d71920] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-black">Horaires d'Ouverture</p>
                    <p className="text-black/60">Lun – Sam : 09h00 – 19h00</p>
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d71920]">Transparence Totale</p>
            <h2 className="mt-1 font-sans text-3xl font-extrabold tracking-tight text-black">
              Foire Aux Questions
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 text-xs">
            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                Vos parfums sont-ils 100% originaux ?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                Absolument, sans aucune exception. Chaque flacon provient des distributeurs officiels européens agréés. Vous pouvez vérifier le conditionnement d'origine, le cellophane scellé et le code de lot gravé sur les bases de données cosmétiques dès réception.
              </p>
            </div>

            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                Comment proposez-vous des prix aussi compétitifs ?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                Les boutiques traditionnelles répercutent des coûts de loyers luxueux exorbitants et les marges de multiples grossistes. En nous approvisionnant directement et en fonctionnant en vente directe au consommateur au Maroc, nous supprimons tous les coûts inutiles.
              </p>
            </div>

            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                Pourquoi interdisez-vous les revendeurs ?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                Dès que des parfums convoités sont proposés à un tarif équitable, des revendeurs opportunistes tentent d'acheter l'intégralité du stock pour le revendre à des prix exorbitants. Nous limitons les volumes par client afin de préserver l'accès pour nos véritables clients.
              </p>
            </div>

            <div className="rounded-lg border border-black/8 bg-[#faf8f5] p-5">
              <h4 className="font-bold text-black text-sm flex items-center gap-2">
                <HelpCircle className="size-4 text-[#d71920] shrink-0" />
                Comment se déroule le paiement à la livraison ?
              </h4>
              <p className="mt-2 text-black/65 leading-relaxed">
                Nous livrons partout au Maroc. Vous vérifiez votre colis scellé directement en présence du livreur avant de payer en espèces. Aucun paiement par carte bancaire préalable n'est requis.
              </p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-xs text-black/50">
              Vous recherchez un parfum particulier ? Consultez notre{" "}
              <Link href="/store" className="font-semibold text-[#d71920] hover:underline">
                Catalogue de Parfums
              </Link>{" "}
              ou écrivez-nous à{" "}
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
