"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/session";
import {
  addOrder,
  deleteOrder,
  updateOrderStatus,
  type Order,
  type OrderStatus,
} from "@/lib/db/orders";
import { sendOrderNotificationEmail } from "@/lib/email/resend";
import { sendWhatsAppOrderNotification } from "@/lib/whatsapp/gateway";

const orderItemSchema = z.object({
  productId: z.string().optional(),
  name: z.string().min(1, "Le nom du produit est requis."),
  size: z.string().optional(),
  price: z.number().positive("Le prix doit être supérieur à 0."),
  quantity: z.number().int().min(1, "La quantité doit être d'au moins 1."),
  image: z.string().optional(),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Veuillez entrer votre nom complet."),
  email: z.string().trim().email("Veuillez entrer une adresse e-mail valide.").optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().optional(),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  items: z.array(orderItemSchema).min(1, "Votre panier est vide."),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export type OrderActionResult = {
  ok: boolean;
  message: string;
  order?: Order;
};

export async function createOrderAction(rawInput: unknown): Promise<OrderActionResult> {
  const parsed = createOrderSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Détails de commande invalides.",
    };
  }

  const { customerName, phone, email, city, address, notes, items } = parsed.data;

  try {
    const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryFee = 0; // Livraison offerte
    const total = subtotal + deliveryFee;

    // 1. Enregistrer la commande
    const order = addOrder({
      customerName,
      phone: phone || email || "Non renseigné",
      email: email || undefined,
      city: city || "Maroc",
      address: address || "À confirmer par WhatsApp",
      notes: notes || undefined,
      paymentMethod: "CASH_ON_DELIVERY",
      items,
      subtotal,
      deliveryFee,
      total,
      status: "PENDING",
    });

    // 2. Envoyer l'alerte WhatsApp instantanée au propriétaire (en français avec détails client)
    try {
      await sendWhatsAppOrderNotification(order);
    } catch (waErr) {
      console.error("Failed to send WhatsApp order notification to owner", waErr);
    }

    // 3. Envoyer l'alerte email Resend
    try {
      await sendOrderNotificationEmail(order);
    } catch (emailErr) {
      console.error("Failed to send order email notification via Resend", emailErr);
    }


    // 3. Revalider le dashboard admin et les commandes
    revalidatePath("/admin/orders");
    revalidatePath("/admin/dashboard");

    return {
      ok: true,
      message: "Commande enregistrée avec succès ! Nous préparons votre parfum pour la livraison.",
      order,
    };
  } catch (err) {
    console.error("Failed to process order", err);
    return {
      ok: false,
      message: "Une erreur est survenue lors de l'enregistrement de votre commande. Veuillez nous contacter sur WhatsApp.",
    };
  }
}

export async function updateOrderStatusAction(
  id: string,
  status: OrderStatus
): Promise<OrderActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Session admin expirée." };
  }

  try {
    const updated = updateOrderStatus(id, status);
    if (updated) {
      revalidatePath("/admin/orders");
      revalidatePath("/admin/dashboard");
      return { ok: true, message: `Commande mise à jour : ${status}.`, order: updated };
    }
    return { ok: false, message: "Commande introuvable." };
  } catch (err) {
    console.error("Failed to update order status", err);
    return { ok: false, message: "Impossible de mettre à jour le statut de la commande." };
  }
}

export async function deleteOrderAction(id: string): Promise<OrderActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Session admin expirée." };
  }

  try {
    const success = deleteOrder(id);
    if (success) {
      revalidatePath("/admin/orders");
      revalidatePath("/admin/dashboard");
      return { ok: true, message: "Commande supprimée." };
    }
    return { ok: false, message: "Commande introuvable." };
  } catch (err) {
    console.error("Failed to delete order", err);
    return { ok: false, message: "Impossible de supprimer la commande." };
  }
}
