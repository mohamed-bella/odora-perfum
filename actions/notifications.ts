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
  email: z.string().trim().email("Please provide a valid email address."),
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
    return { ok: false, message: "Admin session expired. Please log in again." };
  }

  const parsed = receiverSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid receiver details.",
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
      message: `Receiver ${receiver.email} added successfully.`,
      receiver,
    };
  } catch (err) {
    console.error("Failed to add receiver", err);
    return { ok: false, message: "Could not add notification receiver." };
  }
}

export async function deleteNotificationReceiverAction(
  id: string
): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Admin session expired." };
  }

  try {
    const success = deleteNotificationReceiver(id);
    if (success) {
      revalidateNotificationPages();
      return { ok: true, message: "Receiver removed." };
    }
    return { ok: false, message: "Receiver not found." };
  } catch (err) {
    console.error("Failed to delete receiver", err);
    return { ok: false, message: "Could not delete receiver." };
  }
}

export async function toggleNotificationReceiverActiveAction(
  id: string
): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Admin session expired." };
  }

  try {
    const success = toggleNotificationReceiverActive(id);
    if (success) {
      revalidateNotificationPages();
      return { ok: true, message: "Receiver status updated." };
    }
    return { ok: false, message: "Receiver not found." };
  } catch (err) {
    console.error("Failed to toggle receiver", err);
    return { ok: false, message: "Could not update receiver status." };
  }
}

export async function sendTestEmailAction(email: string): Promise<NotificationActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Admin session expired." };
  }

  if (!email || !email.includes("@")) {
    return { ok: false, message: "Please provide a valid destination email." };
  }

  try {
    const result = await sendTestNotificationEmail(email);
    return {
      ok: result.success,
      message: result.message,
    };
  } catch (err) {
    console.error("Test email exception", err);
    return { ok: false, message: "Failed to send test email." };
  }
}
