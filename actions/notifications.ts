"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/session";
import {
  addNotificationReceiver,
  deleteNotificationReceiver,
  toggleNotificationReceiverActive,
  type NotificationReceiver,
} from "@/lib/db/notifications";
import { sendTestNotificationEmail } from "@/lib/email/resend";

const receiverSchema = z.object({
  email: z.string().trim().email("Veuillez fournir une adresse e-mail valide."),
  name: z.string().trim().optional(),
});

export type NotificationActionResult = {
  ok: boolean;
  message: string;
  receiver?: NotificationReceiver;
};

function revalidateNotificationPages() {
  revalidatePath("/admin/notifications");
  revalidatePath("/admin/dashboard");
}

export async function addNotificationReceiverAction(
  rawInput: unknown
): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Session admin expirée. Veuillez vous reconnecter." };
  }

  const parsed = receiverSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Coordonnées de notification invalides.",
    };
  }

  try {
    const receiver = addNotificationReceiver({
      email: parsed.data.email,
      name: parsed.data.name,
    });

    revalidateNotificationPages();
    return {
      ok: true,
      message: `Destinataire ${receiver.email} ajouté avec succès.`,
      receiver,
    };
  } catch (err) {
    console.error("Failed to add receiver", err);
    return { ok: false, message: "Impossible d'ajouter le destinataire de notification." };
  }
}

export async function deleteNotificationReceiverAction(
  id: string
): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Session admin expirée." };
  }

  try {
    const success = deleteNotificationReceiver(id);
    if (success) {
      revalidateNotificationPages();
      return { ok: true, message: "Destinataire supprimé." };
    }
    return { ok: false, message: "Destinataire introuvable." };
  } catch (err) {
    console.error("Failed to delete receiver", err);
    return { ok: false, message: "Impossible de supprimer le destinataire." };
  }
}

export async function toggleNotificationReceiverActiveAction(
  id: string
): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Session admin expirée." };
  }

  try {
    const success = toggleNotificationReceiverActive(id);
    if (success) {
      revalidateNotificationPages();
      return { ok: true, message: "Statut du destinataire mis à jour." };
    }
    return { ok: false, message: "Destinataire introuvable." };
  } catch (err) {
    console.error("Failed to toggle receiver", err);
    return { ok: false, message: "Impossible de mettre à jour le statut du destinataire." };
  }
}

export async function sendTestEmailAction(email: string): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Session admin expirée." };
  }

  if (!email || !email.includes("@")) {
    return { ok: false, message: "Veuillez fournir une adresse e-mail de destination valide." };
  }

  try {
    const result = await sendTestNotificationEmail(email);
    return {
      ok: result.success,
      message: result.message,
    };
  } catch (err) {
    console.error("Test email exception", err);
    return { ok: false, message: "Échec de l'envoi de l'e-mail de test." };
  }
}
