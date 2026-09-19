"use client";

import { useState, useTransition } from "react";
import {
  Mail,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Bell,
  Eye,
  EyeOff,
  ShieldCheck,
  Info,
} from "lucide-react";

import {
  addNotificationReceiverAction,
  deleteNotificationReceiverAction,
  toggleNotificationReceiverActiveAction,
  sendTestEmailAction,
} from "@/actions/notifications";
import type { NotificationReceiver } from "@/lib/db/notifications";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface NotificationsManagerProps {
  initialReceivers: NotificationReceiver[];
}

export function NotificationsManager({ initialReceivers }: NotificationsManagerProps) {
  const [receivers, setReceivers] = useState<NotificationReceiver[]>(initialReceivers);
  const [emailInput, setEmailInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  function handleAddReceiver(e: React.FormEvent) {
    e.preventDefault();
    if (!emailInput.trim()) return;

    startTransition(async () => {
      try {
        const res = await addNotificationReceiverAction({
          email: emailInput.trim(),
          name: nameInput.trim() || undefined,
        });

        setToast({ ok: res.ok, message: res.message });
        if (res.ok && res.receiver) {
          setReceivers((prev) => {
            const filtered = prev.filter((r) => r.id !== res.receiver!.id);
            return [res.receiver!, ...filtered];
          });
          setEmailInput("");
          setNameInput("");
        }
      } catch (err) {
        console.error("Add receiver error", err);
        setToast({ ok: false, message: "Impossible d'ajouter le destinataire email." });
      }
    });
  }

  function handleToggleActive(id: string) {
    startTransition(async () => {
      try {
        const res = await toggleNotificationReceiverActiveAction(id);
        if (res.ok) {
          setReceivers((prev) =>
            prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
          );
          setToast({ ok: true, message: "Statut du destinataire mis à jour." });
        } else {
          setToast({ ok: false, message: res.message });
        }
      } catch (err) {
        console.error("Toggle error", err);
      }
    });
  }

  function handleDelete(id: string, email: string) {
    if (!confirm(`Supprimer ${email} de la liste des notifications de commande ?`)) return;

    startTransition(async () => {
      try {
        const res = await deleteNotificationReceiverAction(id);
        if (res.ok) {
          setReceivers((prev) => prev.filter((r) => r.id !== id));
          setToast({ ok: true, message: `${email} a été supprimé.` });
        } else {
          setToast({ ok: false, message: res.message });
        }
      } catch (err) {
        console.error("Delete receiver error", err);
      }
    });
  }

  async function handleSendTest(targetEmail: string) {
    if (!targetEmail) return;
    setIsTesting(targetEmail);
    setToast(null);

    try {
      const res = await sendTestEmailAction(targetEmail);
      setToast({ ok: res.ok, message: res.message });
    } catch (err) {
      console.error("Test email error", err);
      setToast({ ok: false, message: "Erreur lors de l'envoi de l'email de test." });
    } finally {
      setIsTesting(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`flex items-center justify-between rounded-lg p-3.5 text-xs font-medium ${
            toast.ok
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.ok ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-black/40 hover:text-black cursor-pointer font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Overview & Resend Status Card */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-black/10 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-black/50">Service Email</span>
            <ShieldCheck className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-black">Resend.com</p>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="inline-block size-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs text-emerald-700 font-semibold">Clé API Connectée</span>
          </div>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-black/50">Destinataires Actifs</span>
            <Bell className="size-4 text-[#d71920]" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-black">
            {receivers.filter((r) => r.active).length} sur {receivers.length}
          </p>
          <p className="mt-2 text-xs text-black/50">Recevront les alertes instantanées de commande</p>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-5 shadow-xs sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-black/50">Envoi des Alertes</span>
            <Mail className="size-4 text-blue-600" />
          </div>
          <p className="mt-2 text-xs font-semibold text-black">Alerte Instantanée en Temps Réel</p>
          <p className="mt-1 text-[11px] text-black/55 leading-relaxed">
            Comprend le nom du client, le contact WhatsApp, l'adresse de livraison, les articles commandés et le total.
          </p>
        </div>
      </div>

      {/* Add New Receiver Form */}
      <div className="rounded-xl border border-black/10 bg-white p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-black">
            Ajouter un destinataire de notification de commande
          </h2>
          <p className="mt-1 text-xs text-black/55">
            Ajoutez l'email du gérant, d'un associé ou de la logistique pour être notifié par email dès qu'un client passe une commande.
          </p>
        </div>

        <form onSubmit={handleAddReceiver} className="grid gap-3 sm:grid-cols-[1.5fr_1fr_auto]">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
              Adresse Email <span className="text-[#d71920]">*</span>
            </label>
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="ex. contact@parfumodora.com"
              className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
              Nom du responsable / Libellé <span className="text-black/40 font-normal">(Optionnel)</span>
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="ex. Monir (Fondateur) ou Entrepôt"
              className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
            />
          </div>

          <div className="flex items-end">
            <Button
              type="submit"
              disabled={isPending || !emailInput.trim()}
              className="h-10 w-full sm:w-auto bg-[#d71920] hover:bg-[#b5141a] text-white text-xs font-bold uppercase tracking-wider gap-1.5 px-5"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              <span>Ajouter le destinataire</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Receivers List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-black/60">
            Destinataires configurés ({receivers.length})
          </h3>
        </div>

        {receivers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-black/15 bg-white p-12 text-center">
            <Mail className="mx-auto size-8 text-black/30" />
            <p className="mt-2 text-xs font-semibold text-black/70">Aucun email de notification configuré pour le moment.</p>
            <p className="mt-1 text-[11px] text-black/40">Ajoutez votre adresse email ci-dessus pour recevoir les nouvelles commandes.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-xs">
            <div className="divide-y divide-black/8">
              {receivers.map((rec) => (
                <div
                  key={rec.id}
                  className={`flex flex-wrap items-center justify-between gap-4 p-4 transition-colors ${
                    rec.active ? "bg-white hover:bg-black/[0.01]" : "bg-black/[0.02] opacity-65"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex size-9 items-center justify-center rounded-full ${
                        rec.active ? "bg-emerald-100 text-emerald-800" : "bg-black/10 text-black/40"
                      }`}
                    >
                      <Mail className="size-4" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-black">{rec.email}</span>
                        {rec.active ? (
                          <Badge className="bg-emerald-100 text-emerald-800 text-[9px] py-0 px-1.5">
                            Actif
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[9px] py-0 px-1.5">
                            Inactif
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-black/50">
                        {rec.name || "Responsable boutique"} · Ajouté le{" "}
                        {new Date(rec.createdAt).toLocaleDateString("fr-FR", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleSendTest(rec.email)}
                      disabled={isTesting === rec.email}
                      className="h-8 text-[11px] font-semibold gap-1.5 border-black/15 hover:bg-black hover:text-white"
                    >
                      {isTesting === rec.email ? (
                        <>
                          <Loader2 className="size-3 animate-spin text-[#d71920]" />
                          <span>Envoi…</span>
                        </>
                      ) : (
                        <>
                          <Send className="size-3" />
                          <span>Tester l'envoi</span>
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(rec.id)}
                      disabled={isPending}
                      title={rec.active ? "Désactiver les alertes pour cet email" : "Activer les alertes pour cet email"}
                      className="h-8 text-[11px] text-black/60 hover:text-black"
                    >
                      {rec.active ? <Eye className="size-3.5 text-emerald-700" /> : <EyeOff className="size-3.5 text-amber-700" />}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(rec.id, rec.email)}
                      disabled={isPending}
                      title="Supprimer le destinataire"
                      className="h-8 text-black/40 hover:text-red-600"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Resend Tip / Guidance Card */}
      <div className="rounded-xl border border-blue-150 bg-blue-50/40 p-4 text-xs text-blue-900 flex gap-3">
        <Info className="size-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Information relative au domaine Resend</p>
          <p className="text-[11px] text-blue-800 leading-relaxed">
            Lors de l'utilisation de Resend avec l'adresse bac à sable par défaut (<code className="font-mono text-[10px] bg-blue-100 px-1 py-0.5 rounded">onboarding@resend.dev</code>), Resend délivre les emails directement à l'adresse enregistrée du compte. Pour envoyer vers n'importe quelle adresse personnalisée, associez votre nom de domaine vérifié (ex. <code className="font-mono text-[10px] bg-blue-100 px-1 py-0.5 rounded">parfumodora.com</code>) dans la console Resend.
          </p>
        </div>
      </div>
    </div>
  );
}
