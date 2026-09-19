"use client";

import { useEffect, useState } from "react";
import { Download, Share2, PlusSquare, Check, X, Smartphone, ArrowDown } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Check if already running in standalone mode (installed)
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window.navigator as any).standalone === true;

    setIsStandalone(isStandaloneMode);

    // Detect iOS
    const ua = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(isIosDevice);

    // Capture standard PWA install prompt (Chrome, Edge, Android)
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  if (!mounted) return null;

  // If already installed and running as standalone app, show a neat badge
  if (isStandalone) {
    return (
      <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-2xs">
        <Check className="size-3 text-emerald-600" />
        <span>PWA Installée</span>
      </span>
    );
  }

  const handleInstallClick = async () => {
    // If iOS Safari, always open the step-by-step visual tutorial modal
    if (isIos) {
      setModalOpen(true);
      return;
    }

    // If native prompt is available (Chrome, Android, Edge)
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsStandalone(true);
      }
      setDeferredPrompt(null);
    } else {
      // Fallback instruction modal for other desktop browsers or browsers without native trigger
      setModalOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs transition-all hover:bg-slate-50 hover:border-slate-400 active:scale-95 cursor-pointer"
        title="Installer ODORA en application sur iOS / Android / Ordinateur"
      >
        <Download className="size-3.5 text-[#d71920]" />
        <span>Installer l'app</span>
      </button>

      {/* iOS & Browser Installation Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-md rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-black text-white shadow-xs">
                  <Smartphone className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
                    {isIos ? "Installer sur iPhone / iPad" : "Installer ODORA Admin"}
                  </h3>
                  <p className="text-[11px] text-slate-500">Application Web Progressive Autonome</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex size-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {/* Content for iOS */}
            {isIos ? (
              <div className="mt-4 space-y-4 text-xs text-slate-700">
                <p className="text-slate-600 leading-relaxed">
                  Apple Safari n'autorise pas le téléchargement automatique en un clic. Suivez ces 3 étapes simples pour ajouter ODORA à votre écran d'accueil :
                </p>

                {/* Step 1 */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    1
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Touchez le bouton Partager</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Situé dans la barre d'outils Safari en bas (ou en haut à droite sur iPad) :
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                      <Share2 className="size-3.5" />
                      <span>Icône Partager (Carré avec flèche vers le haut)</span>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    2
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Sélectionnez « Sur l'écran d'accueil »</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Faites défiler le menu d'actions Safari et touchez :
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-2xs">
                      <PlusSquare className="size-3.5 text-slate-700" />
                      <span>Sur l&apos;écran d&apos;accueil</span>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    3
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Touchez « Ajouter » en haut à droite</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Confirmez le nom et l'icône. C'est prêt !
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] text-emerald-800 flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-emerald-600" />
                  <span>L'application s'ouvre en plein écran sans barre d'adresse, comme une application native.</span>
                </div>
              </div>
            ) : (
              /* Non-iOS desktop/android instruction */
              <div className="mt-4 space-y-3 text-xs text-slate-700">
                <p className="text-slate-600 leading-relaxed">
                  Installez ODORA sur votre appareil pour un accès direct et plein écran à votre tableau de bord :
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <ArrowDown className="size-4 text-[#d71920]" />
                    <span>Sur Chrome, Edge ou Android :</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Repérez l'icône d'installation <span className="font-bold text-black">(⊕)</span> dans la barre d'adresse, ou ouvrez le menu du navigateur <span className="font-bold text-black">(⋮)</span> et choisissez <strong>« Installer ODORA Admin »</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* Footer Button */}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-full sm:w-auto rounded-lg bg-black px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-[#d71920] transition-colors cursor-pointer"
              >
                J'ai compris
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
