import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export type NotificationReceiver = {
  id: string;
  email: string;
  name?: string;
  active: boolean;
  createdAt: string;
};

function getFilePath(): string {
  return resolve(process.cwd(), "data", "notification-receivers.json");
}

function getDefaultReceivers(): NotificationReceiver[] {
  const envEmail = process.env.ADMIN_EMAIL;
  const adminEmail = (envEmail && !envEmail.endsWith(".local")) ? envEmail : "mohamedbella235@gmail.com";
  return [
    {
      id: "rec-owner-1",
      email: adminEmail,
      name: "Store Owner",
      active: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function getNotificationReceivers(options?: { includeInactive?: boolean }): NotificationReceiver[] {
  const filePath = getFilePath();
  try {
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((r) => (options?.includeInactive ? true : r.active));
      }
    }
  } catch (err) {
    console.error("Failed to read notification-receivers.json", err);
  }

  const defaults = getDefaultReceivers();
  saveNotificationReceivers(defaults);
  return options?.includeInactive ? defaults : defaults.filter((r) => r.active);
}

export function saveNotificationReceivers(receivers: NotificationReceiver[]): void {
  try {
    const dir = resolve(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(getFilePath(), JSON.stringify(receivers, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write notification-receivers.json", err);
  }
}

export function addNotificationReceiver(data: { email: string; name?: string }): NotificationReceiver {
  const current = getNotificationReceivers({ includeInactive: true });
  const trimmedEmail = data.email.trim().toLowerCase();

  // Check if email already exists
  const existing = current.find((r) => r.email.toLowerCase() === trimmedEmail);
  if (existing) {
    // If it was inactive, reactivate it
    if (!existing.active) {
      existing.active = true;
      if (data.name) existing.name = data.name.trim();
      saveNotificationReceivers(current);
    }
    return existing;
  }

  const newReceiver: NotificationReceiver = {
    id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    email: trimmedEmail,
    name: data.name?.trim() || undefined,
    active: true,
    createdAt: new Date().toISOString(),
  };

  current.unshift(newReceiver);
  saveNotificationReceivers(current);
  return newReceiver;
}

export function deleteNotificationReceiver(id: string): boolean {
  const current = getNotificationReceivers({ includeInactive: true });
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length !== current.length) {
    saveNotificationReceivers(filtered);
    return true;
  }
  return false;
}

export function toggleNotificationReceiverActive(id: string): boolean {
  const current = getNotificationReceivers({ includeInactive: true });
  const target = current.find((r) => r.id === id);
  if (target) {
    target.active = !target.active;
    saveNotificationReceivers(current);
    return true;
  }
  return false;
}

export function getActiveReceiverEmails(): string[] {
  const active = getNotificationReceivers({ includeInactive: false });
  return active.map((r) => r.email);
}
