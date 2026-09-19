import type { Metadata } from "next";
import { CheckCircle2, Sliders, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Politique des Cookies | ODORA Parfums",
  description:
    "Politique relative aux cookies de ODORA Parfums. Découvrez nos cookies essentiels, la gestion de session et notre engagement pour le respect de votre vie privée.",
};

export default function CookiesPage() {
  return (
    <div className="bg-[#faf8f5] text-black">
      {/* Header */}
      <section className="border-b border-black/10 bg-white py-14 sm:py-16">
        <div className="page-shell max-w-3xl">
          <p className="eyebrow text-[#d71920]">Transparence & Données</p>
          <h1 className="display-title mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Politique des Cookies
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-black/60">
            Dernière mise à jour : Septembre 2026 · ODORA Parfums
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 sm:py-16">
        <div className="page-shell max-w-3xl space-y-10 text-xs sm:text-sm text-black/75 leading-relaxed">
          
          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">1. Que sont les Cookies ?</h2>
            <p>
              Les cookies sont de petits fichiers texte déposés sur votre navigateur ou appareil lors de la consultation de sites web. Ils permettent à notre plateforme de mémoriser vos préférences (telles que les articles placés dans votre panier), de sécuriser vos transactions et d'assurer la continuité de votre session.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">2. Cookies Utilisés par ODORA</h2>
            <p>
              ODORA applique une philosophie stricte de respect de la vie privée. Nous n'utilisons aucun réseau publicitaire intrusif ni traçage comportemental invasif. Nous déployons uniquement :
            </p>

            <div className="space-y-3 pt-2">
              <div className="rounded-lg border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2 font-bold text-black">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  <span>Cookies Strictement Nécessaires & Opérationnels</span>
                </div>
                <p className="mt-1.5 text-xs text-black/65">
                  Indispensables au bon fonctionnement de la boutique. Ils conservent le contenu de votre panier, maintiennent les sessions d'authentification sécurisées et protègent notre infrastructure contre les robots malveillants et le pillage de stocks.
                </p>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2 font-bold text-black">
                  <Sliders className="size-4 text-blue-600" />
                  <span>Cookies de Préférences & de Fonctionnalité</span>
                </div>
                <p className="mt-1.5 text-xs text-black/65">
                  Mémorisent vos sélections de navigation, vos filtres dans le catalogue de parfums et fluidifient l'exploration de nos flacons.
                </p>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-4">
                <div className="flex items-center gap-2 font-bold text-black">
                  <Shield className="size-4 text-[#d71920]" />
                  <span>Diagnostics de Sécurité Anti-Revendeurs</span>
                </div>
                <p className="mt-1.5 text-xs text-black/65">
                  Mécanismes de protection visant à préserver notre stock des scripts d'achats automatisés et de la spéculation en gros.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-sans text-xl font-bold text-black">3. Comment Gérer ou Désactiver les Cookies</h2>
            <p>
              Vous pouvez paramétrer ou désactiver les cookies à tout moment via les réglages de votre navigateur (Chrome, Safari, Firefox, Edge). Veuillez noter que la désactivation des cookies essentiels peut perturber l'ajout de parfums à votre panier ou la finalisation de votre commande.
            </p>
          </div>

          <div className="space-y-3 border-t border-black/10 pt-6">
            <h2 className="font-sans text-xl font-bold text-black">4. Contact & Renseignements</h2>
            <p>
              Pour toute question relative à notre utilisation des cookies ou à notre politique de confidentialité, écrivez-nous à{" "}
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
