"use client";

import { useState, useTransition } from "react";
import { Send, CheckCircle2, MessageCircle, Loader2 } from "lucide-react";
import { submitContactMessage } from "@/actions/requests";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ message: string; whatsappUrl?: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const res = await submitContactMessage({
          name: name.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim() || undefined,
          subject: subject.trim(),
          message: message.trim(),
        });

        if (res.ok) {
          setSuccessInfo({
            message: res.message,
            whatsappUrl: res.whatsappUrl,
          });
          setName("");
          setEmail("");
          setWhatsapp("");
          setSubject("");
          setMessage("");
        } else {
          setError(res.message);
        }
      } catch (err) {
        console.error("Contact submit error", err);
        setError("Une erreur est survenue lors de l'envoi de votre message. Veuillez écrire directement à contact@parfumodora.com.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-black/10 bg-white p-6 sm:p-8 shadow-xs">
      {successInfo ? (
        <div className="space-y-5 py-8 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-8" />
          </div>
          <div>
            <h3 className="font-sans text-2xl font-extrabold text-black">Message Envoyé avec Succès</h3>
            <p className="mt-2 text-sm text-black/60 max-w-md mx-auto leading-relaxed">
              {successInfo.message}
            </p>
          </div>
          {successInfo.whatsappUrl && (
            <div className="pt-2">
              <a
                href={successInfo.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded bg-[#25D366] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#1EBE5D] transition-colors"
              >
                <MessageCircle className="size-4" />
                Ou écrivez-nous sur WhatsApp
              </a>
            </div>
          )}
          <div className="pt-4 border-t border-black/5">
            <button
              type="button"
              onClick={() => setSuccessInfo(null)}
              className="text-xs font-semibold text-[#d71920] hover:underline cursor-pointer"
            >
              Envoyer un autre message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="border-b border-black/8 pb-4">
            <h3 className="font-sans text-xl font-bold text-black">Envoyez-nous un Message</h3>
            <p className="mt-1 text-xs text-black/50">
              Pour toute question générale, commande de parfum ou vérification de lot.
            </p>
          </div>

          {error && (
            <div className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                Nom complet <span className="text-[#d71920]">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Yassine Bennani"
                className="mt-1.5 h-11 w-full rounded border border-black/15 bg-white px-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                Adresse e-mail <span className="text-[#d71920]">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className="mt-1.5 h-11 w-full rounded border border-black/15 bg-white px-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                Numéro WhatsApp <span className="text-black/40 font-normal">(Optionnel)</span>
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+212 600 000 000"
                className="mt-1.5 h-11 w-full rounded border border-black/15 bg-white px-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                Objet <span className="text-[#d71920]">*</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Demande d'authenticité, suivi de commande..."
                className="mt-1.5 h-11 w-full rounded border border-black/15 bg-white px-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
              Message <span className="text-[#d71920]">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Indiquez-nous comment nous pouvons vous aider..."
              className="mt-1.5 w-full rounded border border-black/15 bg-white p-3.5 text-xs text-black outline-none transition-colors placeholder:text-black/35 focus:border-black resize-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <p className="text-[11px] text-black/45">
              Contact direct : <a href="mailto:contact@parfumodora.com" className="font-semibold text-black underline">contact@parfumodora.com</a>
            </p>
            <button
              type="submit"
              disabled={isPending}
              className="flex h-11 items-center justify-center gap-2 rounded bg-[#d71920] px-6 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-[#b5141a] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Envoi en cours…
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  Envoyer le Message
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
