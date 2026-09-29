"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, MessageCircle, Send, X } from "lucide-react";

import { submitPerfumeRequest } from "@/actions/requests";
import { ODORA_PHONE_DISPLAY, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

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

  const directWhatsAppLink = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Bonjour, je souhaite demander un parfum. Pouvez-vous m'aider ?",
  )}`;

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
        setError("Une erreur est survenue. Réessayez ou contactez-nous sur WhatsApp.");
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
          handleResetAndClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-perfume-title"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-sm border border-gray-400 border-t-4 border-t-[#74161c] bg-white shadow-xl"
      >
        <header className="flex items-start justify-between border-b border-gray-300 px-5 py-4">
          <div>
            <h2 id="request-perfume-title" className="text-xl font-bold text-[#74161c]">
              Demander un parfum
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Indiquez vos coordonnées et le parfum que vous recherchez.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="ml-3 rounded-sm border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-100 hover:text-[#74161c]"
            aria-label="Fermer"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="p-5">
          {successInfo ? (
            <div className="space-y-4 py-2 text-center">
              <CheckCircle2 className="mx-auto size-9 text-[#74161c]" />
              <div>
                <h3 className="text-lg font-bold text-gray-900">Demande envoyée</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{successInfo.message}</p>
              </div>
              <a
                href={successInfo.whatsappUrl ?? directWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#74161c] bg-[#8b1e24] px-4 py-2 text-sm font-bold text-white hover:bg-[#74161c]"
              >
                <MessageCircle className="size-4" />
                Continuer sur WhatsApp
              </a>
              <div>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="text-sm text-gray-600 underline hover:text-[#74161c]"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div role="alert" className="border border-[#8b1e24] bg-red-50 p-3 text-sm text-[#74161c]">
                  {error}
                </div>
              )}

              <a
                href={directWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-sm border border-[#74161c] bg-white px-4 py-2 text-sm font-semibold text-[#74161c] hover:bg-red-50"
              >
                <MessageCircle className="size-4" />
                WhatsApp direct · {ODORA_PHONE_DISPLAY}
              </a>

              <div>
                <label htmlFor="request-perfume-name" className="mb-1 block text-sm font-semibold text-gray-800">
                  Nom complet <span className="text-[#8b1e24]">*</span>
                </label>
                <input
                  id="request-perfume-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Votre nom"
                  className="w-full rounded-sm border border-gray-400 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#74161c] focus:ring-1 focus:ring-[#74161c]"
                />
              </div>

              <div>
                <label htmlFor="request-perfume-whatsapp" className="mb-1 block text-sm font-semibold text-gray-800">
                  Votre numéro WhatsApp <span className="text-[#8b1e24]">*</span>
                </label>
                <input
                  id="request-perfume-whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+212 6 00 00 00 00"
                  className="w-full rounded-sm border border-gray-400 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#74161c] focus:ring-1 focus:ring-[#74161c]"
                />
              </div>

              <div>
                <label htmlFor="request-perfume-message" className="mb-1 block text-sm font-semibold text-gray-800">
                  Parfum recherché <span className="text-[#8b1e24]">*</span>
                </label>
                <textarea
                  id="request-perfume-message"
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Marque, nom et contenance"
                  className="w-full resize-y rounded-sm border border-gray-400 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#74161c] focus:ring-1 focus:ring-[#74161c]"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-sm border border-[#74161c] bg-[#8b1e24] px-4 py-2 text-sm font-bold text-white hover:bg-[#74161c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                {isPending ? "Envoi en cours..." : "Envoyer la demande"}
              </button>

              <div className="border-t border-gray-300 pt-3 text-center">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="text-sm text-gray-600 underline hover:text-[#74161c]"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
