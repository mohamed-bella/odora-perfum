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
        <span>PWA Installed</span>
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
        title="Install ODORA as an App on iOS / Android / Desktop"
      >
        <Download className="size-3.5 text-[#d71920]" />
        <span>Install App</span>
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
                    {isIos ? "Install on iPhone / iPad" : "Install ODORA Dashboard"}
                  </h3>
                  <p className="text-[11px] text-slate-500">Standalone Progressive Web App</p>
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
                  Apple Safari does not allow automatic 1-click downloads. Follow these 3 simple steps to add the ODORA Dashboard to your home screen:
                </p>

                {/* Step 1 */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    1
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Tap the Share button</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Located in the bottom Safari toolbar (or top right on iPad):
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                      <Share2 className="size-3.5" />
                      <span>Share icon (Square with arrow)</span>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    2
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Select &quot;Add to Home Screen&quot;</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Scroll down the Safari action list and tap:
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-2xs">
                      <PlusSquare className="size-3.5 text-slate-700" />
                      <span>Sur l&apos;écran d&apos;accueil / Add to Home Screen</span>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    3
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Tap &quot;Add&quot; in the top-right</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Confirm the icon and name. Done!
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] text-emerald-800 flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-emerald-600" />
                  <span>The app opens full-screen without address bars, just like an App Store app.</span>
                </div>
              </div>
            ) : (
              /* Non-iOS desktop/android instruction */
              <div className="mt-4 space-y-3 text-xs text-slate-700">
                <p className="text-slate-600 leading-relaxed">
                  Install ODORA on your device for immediate, full-screen standalone access to your dashboard:
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <ArrowDown className="size-4 text-[#d71920]" />
                    <span>In Chrome, Edge, or Android:</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Look for the install icon <span className="font-bold text-black">(⊕)</span> in your browser&apos;s address bar, or open your browser menu <span className="font-bold text-black">(⋮)</span> and choose <strong>&quot;Install ODORA Admin&quot;</strong>.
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
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
