"use client";

import { useState, useTransition } from "react";
import { Sparkles, X, Send, CheckCircle2, MessageCircle, ShieldCheck, Loader2 } from "lucide-react";
import { submitPerfumeRequest } from "@/actions/requests";

interface RequestPerfumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RequestPerfumeModal({ isOpen, onClose }: RequestPerfumeModalProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ message: string; whatsappUrl?: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Veuillez entrer votre nom.");
      return;
    }
    if (!whatsapp.trim() || whatsapp.trim().length < 8) {
      setError("Veuillez entrer un numéro WhatsApp valide.");
      return;
    }
    if (!message.trim() || message.trim().length < 3) {
      setError("Veuillez décrire le parfum que vous souhaitez que nous trouvions.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await submitPerfumeRequest({
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          message: message.trim(),
        });

        if (res.ok) {
          setSuccessInfo({
            message: res.message,
            whatsappUrl: res.whatsappUrl,
          });
        } else {
          setError(res.message);
        }
      } catch (err) {
        console.error("Perfume request error", err);
        setError("Une erreur inattendue est survenue. Veuillez réessayer ou nous contacter sur WhatsApp.");
      }
    });
  }

  function handleResetAndClose() {
    setName("");
    setWhatsapp("");
    setMessage("");
    setError(null);
    setSuccessInfo(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
          handleResetAndClose();
        }
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-md border border-black/10 bg-white shadow-2xl">
        {/* Top Accent bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#111] via-[#d71920] to-[#111]" />

        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-black/8 px-6 py-5">
          <div>
            <div className="flex items-center gap-1.5 text-[#d71920]">
              <Sparkles className="size-4" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Recherche Sur-Mesure</span>
            </div>
            <h3 className="mt-1 font-sans text-2xl font-extrabold tracking-tight text-black">
              Demander un Parfum
            </h3>
            <p className="mt-1 text-xs text-black/55">
              Vous ne trouvez pas votre fragrance préférée ? Nous trouvons pour vous des flacons authentiques directement auprès de nos stocks certifiés à prix juste.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleResetAndClose();
            }}
            className="rounded-full p-1.5 text-black/40 hover:bg-black/5 hover:text-black cursor-pointer"
            aria-label="Fermer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Direct Stock & Anti-Reseller Badge */}
        <div className="bg-[#faf8f5] px-6 py-3 border-b border-black/5 flex items-center gap-2.5 text-[11px] text-black/70">
          <ShieldCheck className="size-4 text-emerald-700 shrink-0" />
          <span>
            <strong className="font-semibold text-black">Garantie Stock Direct :</strong> Flacons 100% originaux. Prix justes anti-spéculation directement pour vous.
          </span>
        </div>

        {/* Body / Form */}
        <div className="p-6">
          {successInfo ? (
            <div className="space-y-5 py-4 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="size-7" />
              </div>
              <div>
                <h4 className="font-sans text-lg font-bold text-black">Demande bien reçue !</h4>
                <p className="mt-2 text-xs text-black/60 leading-relaxed max-w-sm mx-auto">
                  {successInfo.message}
                </p>
              </div>

              {successInfo.whatsappUrl && (
                <div className="pt-2">
                  <a
                    href={successInfo.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded bg-[#25D366] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#1EBE5D] transition-colors"
                  >
                    <MessageCircle className="size-4" />
                    Ouvrir sur WhatsApp
                  </a>
                  <p className="mt-2 text-[10px] text-black/40">
                    Obtenez une confirmation immédiate du prix et des disponibilités sur WhatsApp
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-black/5">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="text-xs font-medium text-black/50 hover:text-black cursor-pointer"
                >
                  Fermer cette fenêtre
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {error}
                </div>
              )}

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                  Votre nom complet <span className="text-[#d71920]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Yassine Bennani"
                  className="mt-1.5 h-10 w-full rounded border border-black/15 bg-white px-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black"
                />
              </div>

              {/* WhatsApp Number */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                  Numéro de téléphone WhatsApp <span className="text-[#d71920]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+212 600 000 000"
                  className="mt-1.5 h-10 w-full rounded border border-black/15 bg-white px-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black"
                />
                <p className="mt-1 text-[10px] text-black/40">
                  Nous vous contacterons sur WhatsApp pour confirmer le prix et le numéro de lot.
                </p>
              </div>

              {/* Perfume Details */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                  Nom du parfum & Détails <span className="text-[#d71920]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="ex: Dior Sauvage Elixir 100ml, Tom Ford Ombré Leather, ou Creed Aventus..."
                  className="mt-1.5 w-full rounded border border-black/15 bg-white p-3 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black resize-none"
                />
              </div>

              {/* Anti-reseller disclaimer */}
              <p className="text-[10px] text-black/45 italic">
                * Odora réserve ses stocks exclusivement aux particuliers et aux passionnés. Les commandes en gros destinées à la revente sont systématiquement annulées.
              </p>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="h-10 rounded border border-black/15 px-4 text-xs font-semibold text-black/70 hover:bg-black/5 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex h-10 items-center justify-center gap-2 rounded bg-[#d71920] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-[#b5141a] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Envoi en cours…
                    </>
                  ) : (
                    <>
                      <Send className="size-3.5" />
                      Envoyer la Demande
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
