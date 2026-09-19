import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Politique de Confidentialité | ODORA Parfums",
  description:
    "Politique de confidentialité de ODORA Parfums. Gestion de vos données personnelles, sécurité des livraisons et respect de la vie privée selon la loi marocaine 09-08.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-16">
        <div className="page-shell max-w-3xl">
          <p className="eyebrow text-[#d71920]">Mentions Légales & Conformité</p>
          <h1 className="display-title mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Politique de Confidentialité
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-black/60">
            Dernière mise à jour : Septembre 2026 · ODORA Parfums (Casablanca, Maroc)
          </p>
        </div>
      </section>

      {/* Policy Content */}
      <section className="py-12 sm:py-16">
        <div className="page-shell max-w-3xl space-y-10 text-xs sm:text-sm text-black/75 leading-relaxed">
          
          {/* Introduction */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">1. Aperçu & Engagement</h2>
            <p>
              ODORA Parfums (« ODORA », « nous », « notre ») accorde une importance primordiale à votre confiance. Nous nous engageons à fournir des parfums de luxe 100% authentiques via des circuits directs d'approvisionnement au Maroc. Dans ce cadre, nous traitons vos données personnelles avec une stricte confidentialité et sécurité.
            </p>
            <p>
              Cette politique explique comment vos données sont collectées, utilisées et protégées lorsque vous visitez{" "}
              <Link href="/" className="font-semibold text-black underline">parfumodora.com</Link> ou commandez sur notre catalogue.
            </p>
          </div>

          {/* Data Collected */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">2. Informations Collectées</h2>
            <p>
              Nous collectons uniquement les données strictement nécessaires à l'acheminement de votre commande, à la vérification de vos demandes et à la coordination de la livraison :
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Données de commande & de livraison :</strong> Nom complet, adresse précise, ville et numéro de téléphone mobile / WhatsApp indispensables à nos transporteurs partenaires pour assurer la livraison.
              </li>
              <li>
                <strong>Correspondances :</strong> Échanges transmis via nos formulaires de contact, demandes de parfums ou emails adressés à <a href="mailto:contact@parfumodora.com" className="font-semibold text-[#d71920]">contact@parfumodora.com</a>.
              </li>
              <li>
                <strong>Données techniques de navigation :</strong> Journaux serveurs anonymisés (adresse IP, type de navigateur, pages visitées) utilisés exclusivement pour la sécurité de la boutique, la prévention des fraudes et la lutte contre les robots d'achats spéculatifs.
              </li>
            </ul>
          </div>

          {/* Anti-Reseller & Anti-Hoarding Verification */}
          <div className="rounded-lg border border-black/10 bg-white p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#d71920] font-bold">
              <ShieldCheck className="size-4" />
              <span>Notification de Vérification Anti-Revendeurs</span>
            </div>
            <p className="text-xs text-black/70">
              Parce qu'ODORA propose des flacons authentiques à prix direct équitable, nous surveillons activement les tentatives d'achats massifs à visée spéculative. Les informations de commande peuvent faire l'objet de vérifications pour contrer les robots automatisés et le détournement de stocks.
            </p>
          </div>

          {/* How We Use Your Data */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">3. Utilisation de Vos Données</h2>
            <p>Vos informations sont traitées exclusivement pour les finalités suivantes :</p>
            <div className="grid gap-3 sm:grid-cols-2 pt-2">
              <div className="rounded border border-black/8 bg-white p-4">
                <p className="font-bold text-black flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Expédition des Commandes
                </p>
                <p className="mt-1 text-xs text-black/60">
                  Coordination de la livraison rapide à domicile avec nos transporteurs partenaires partout au Maroc.
                </p>
              </div>
              <div className="rounded border border-black/8 bg-white p-4">
                <p className="font-bold text-black flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Service Clientèle
                </p>
                <p className="mt-1 text-xs text-black/60">
                  Réponses à vos demandes de parfums, vérification des numéros de lot et suivi de livraison sur WhatsApp.
                </p>
              </div>
            </div>
          </div>

          {/* Never Sold */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">4. Aucune Cession Commerciale de Données</h2>
            <p>
              Nous <strong>ne vendons, ne louons et ne cédons en aucun cas vos informations personnelles</strong> à des régies publicitaires ou à des tiers. Vos données sont exclusivement partagées avec nos transporteurs agréés au Maroc dans le seul but d'effectuer la livraison physique.
            </p>
          </div>

          {/* Security */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">5. Sécurité des Données</h2>
            <p>
              Nous appliquons les protocoles de chiffrement SSL standard et des bases de données sécurisées afin de prémunir vos informations contre tout accès non autorisé, perte ou altération.
            </p>
          </div>

          {/* Your Rights */}
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">6. Vos Droits (Loi 09-08)</h2>
            <p>
              Conformément à la législation applicable relative à la protection des données personnelles (notamment la loi marocaine n° 09-08), vous disposez d'un droit d'accès, de rectification et de suppression de vos données personnelles à tout moment.
            </p>
            <p>
              Pour exercer vos droits ou pour toute question, écrivez-nous directement à{" "}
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
