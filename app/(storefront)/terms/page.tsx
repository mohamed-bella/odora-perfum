import type { Metadata } from "next";
import Link from "next/link";
import { Ban, CheckCircle2, Truck, AlertTriangle, Scale } from "lucide-react";
import { ODORA_PHONE_DISPLAY, ODORA_PHONE_NATIONAL, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Conditions Générales de Vente & Politique Anti-Revendeurs | ODORA Parfums",
  description:
    "Conditions générales de vente ODORA Parfums : parfums 100% originaux, garantie stock direct, prix équitables et protection anti-revendeurs au Maroc.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-16">
        <div className="page-shell max-w-3xl">
          <p className="eyebrow text-[#d71920]">Droits des Consommateurs & Conditions de Vente</p>
          <h1 className="display-title mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Conditions Générales de Vente
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-black/60">
            Dernière mise à jour : Septembre 2026 · Régissant la distribution et les ventes de stock direct ODORA Parfums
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
              1. Modèle Commercial & Garantie d'Authenticité
            </h2>
            <p>
              ODORA Parfums (« ODORA ») est une maison spécialisée dans la haute parfumerie basée à Casablanca, Maroc. Nous approvisionnons nos flacons de luxe 100% originaux directement auprès de dépositaires européens et fabricants agréés.
            </p>
            <div className="rounded-lg border border-black/10 bg-white p-4 space-y-2">
              <p className="font-semibold text-black flex items-center gap-2 text-xs">
                <CheckCircle2 className="size-4 text-emerald-600" />
                Garantie d'Authenticité Stock Direct
              </p>
              <p className="text-xs text-black/65">
                Chaque parfum vendu par ODORA est garanti 100% authentique, inaltéré et scellé sous blister d'origine fabricant. Chaque flacon possède son code de lot officiel vérifiable, concordant rigoureusement avec celui de l'emballage.
              </p>
            </div>
          </div>

          {/* Section 2: Strict Anti-Reseller Policy */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#d71920]">
              <Ban className="size-5" />
              <h2 className="font-sans text-xl font-bold text-black">
                2. Politique Anti-Revendeurs & Protection du Consommateur
              </h2>
            </div>
            <p>
              ODORA a pour vocation de livrer la haute parfumerie directement aux particuliers passionnés à un prix juste issu du stock d'origine. Nous combattons activement la spéculation et les marges abusives des intermédiaires.
            </p>
            
            <div className="rounded-xl border-2 border-[#d71920]/20 bg-red-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d71920]">
                <AlertTriangle className="size-4" />
                Interdiction de Revente & Plafonnement des Volumes
              </div>
              <ul className="list-disc pl-5 space-y-2 text-xs text-black/80">
                <li>
                  <strong>Usage Personnel Exclusif :</strong> Tous les articles acquis auprès d'ODORA sont strictement destinés à un usage personnel ou à des cadeaux. La revente commerciale, la redistribution sur les réseaux sociaux et le décantage non autorisé sont formellement proscrits.
                </li>
                <li>
                  <strong>Limites par Foyer :</strong> Pour éviter que des revendeurs n'accaparent les stocks, ODORA instaure un plafond d'achat (maximum 2 à 3 unités d'une même référence par foyer / numéro de téléphone).
                </li>
                <li>
                  <strong>Droit d'Annulation :</strong> ODORA se réserve le droit d'annuler toute commande présentant des indices de spéculation commerciale, d'utilisation de robots automatisés ou de revente illégitime.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 3: Honest Direct Pricing */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">3. Tarification Directe & Transparente</h2>
            <p>
              Les prix affichés sur <Link href="/store" className="font-semibold text-black underline">parfumodora.com</Link> sont indiqués en Dirhams Marocains (MAD) toutes taxes comprises. Grâce à nos relations d'approvisionnement directes et à une logistique sans intermédiaires, nous faisons bénéficier nos clients de tarifs directs compétitifs, affranchis des marges exorbitantes des boutiques traditionnelles.
            </p>
          </div>

          {/* Section 4: Cash on Delivery & Order Fulfillment */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black flex items-center gap-2">
              <Truck className="size-5 text-[#d71920]" />
              4. Commandes, Expédition & Paiement à la Livraison
            </h2>
            <p>
              Nous assurons la livraison express dans l'ensemble des villes du Maroc (Casablanca, Rabat, Marrakech, Tanger, Fès, Meknès, Agadir, Oujda...) :
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs text-black/80">
              <li>
                <strong>Délais d'Expédition :</strong> 24 heures pour Casablanca et Rabat ; 48 heures pour les autres régions du Maroc.
              </li>
              <li>
                <strong>Paiement à la Livraison :</strong> Le règlement s'effectue directement en espèces auprès de notre livreur partenaire lors de la remise en main propre.
              </li>
              <li>
                <strong>Livraison Gratuite :</strong> Toute commande supérieure à 700 MAD bénéficie de la livraison offerte.
              </li>
            </ul>
          </div>

          {/* Section 5: Inspection & Returns */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">5. Inspection à la Livraison & Conditions de Retour</h2>
            <p>
              Nous tenons à ce que vous ayez une sérénité absolue :
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs text-black/80">
              <li>
                <strong>Vérification Visuelle :</strong> Vous pouvez inspecter le conditionnement extérieur et le blister scellé en présence du livreur avant de régler en espèces.
              </li>
              <li>
                <strong>Articles Endommagés ou Non Conformes :</strong> Si un colis arrive endommagé ou non conforme, refusez la livraison ou prévenez immédiatement notre équipe à <a href="mailto:contact@parfumodora.com" className="font-semibold text-[#d71920]">contact@parfumodora.com</a> sous 48 heures.
              </li>
              <li>
                <strong>Hygiène & Emballages Scellés :</strong> Pour des raisons strictes d'hygiène et de sécurité sanitaire, les parfums ouverts, déblistérés ou vaporisés ne peuvent faire l'objet d'aucun retour dès lors que le scellé d'usine est rompu.
              </li>
            </ul>
          </div>

          {/* Section 6: Inquiries & Contact */}
          <div className="space-y-3 border-t border-black/10 pt-6">
            <h2 className="font-sans text-xl font-bold text-black">6. Contact Officiel & Support Client</h2>
            <p>
              Pour toute question relative à ces conditions, à la vérification d'un lot ou pour le suivi d'une commande :
            </p>
            <div className="rounded-lg border border-black/10 bg-white p-4 text-xs space-y-1.5">
              <p><strong>ODORA Parfums</strong></p>
              <p>Email : <a href="mailto:contact@parfumodora.com" className="text-[#d71920] underline">contact@parfumodora.com</a></p>
              <p>
                WhatsApp Concierge :{" "}
                <a
                  href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-700 underline"
                >
                  {ODORA_PHONE_DISPLAY} ({ODORA_PHONE_NATIONAL})
                </a>
              </p>
              <p>Siège : Casablanca, Maroc</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
