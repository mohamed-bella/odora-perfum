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

const orderItemSchema = z.object({
  productId: z.string().optional(),
  name: z.string().min(1, "Product name is required."),
  size: z.string().optional(),
  price: z.number().positive("Price must be greater than 0."),
  quantity: z.number().int().min(1, "Quantity must be at least 1."),
  image: z.string().optional(),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address.").optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().optional(),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  items: z.array(orderItemSchema).min(1, "Your cart is empty."),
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
      message: parsed.error.issues[0]?.message ?? "Invalid order details.",
    };
  }

  const { customerName, phone, email, city, address, notes, items } = parsed.data;

  try {
    const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryFee = 0; // Complimentary direct delivery
    const total = subtotal + deliveryFee;

    // 1. Save order to database
    const order = addOrder({
      customerName,
      phone: phone || email || "Non renseigné",
      email: email || undefined,
      city: city || "Morocco",
      address: address || "A confirmer par WhatsApp",
      notes: notes || undefined,
      paymentMethod: "CASH_ON_DELIVERY",
      items,
      subtotal,
      deliveryFee,
      total,
      status: "PENDING",
    });

    // 2. Send instant Resend email alert to all owners / receivers
    try {
      await sendOrderNotificationEmail(order);
    } catch (emailErr) {
      console.error("Failed to send order email notification via Resend", emailErr);
    }

    // 3. Revalidate admin dashboard and orders page
    revalidatePath("/admin/orders");
    revalidatePath("/admin/dashboard");

    return {
      ok: true,
      message: "Order placed successfully! We will prepare your fragrance for delivery.",
      order,
    };
  } catch (err) {
    console.error("Failed to process order", err);
    return {
      ok: false,
      message: "We encountered an issue saving your order. Please try contacting us on WhatsApp.",
    };
  }
}

export async function updateOrderStatusAction(
  id: string,
  status: OrderStatus
): Promise<OrderActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Admin session expired." };
  }

  try {
    const updated = updateOrderStatus(id, status);
    if (updated) {
      revalidatePath("/admin/orders");
      revalidatePath("/admin/dashboard");
      return { ok: true, message: `Order marked as ${status}.`, order: updated };
    }
    return { ok: false, message: "Order not found." };
  } catch (err) {
    console.error("Failed to update order status", err);
    return { ok: false, message: "Could not update order status." };
  }
}

export async function deleteOrderAction(id: string): Promise<OrderActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Admin session expired." };
  }

  try {
    const success = deleteOrder(id);
    if (success) {
      revalidatePath("/admin/orders");
      revalidatePath("/admin/dashboard");
      return { ok: true, message: "Order deleted." };
    }
    return { ok: false, message: "Order not found." };
  } catch (err) {
    console.error("Failed to delete order", err);
    return { ok: false, message: "Could not delete order." };
  }
}
