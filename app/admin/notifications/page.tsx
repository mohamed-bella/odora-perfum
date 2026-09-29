import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NotificationsManager } from "@/components/admin/notifications-manager";
import { getNotificationReceivers } from "@/lib/db/notifications";

export const metadata: Metadata = {
  title: "Notifications Email & Destinataires · ODORA Admin",
};

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const receivers = getNotificationReceivers({ includeInactive: true });

  return (
    <AdminShell>
      <div>
        <AdminPageHeader title="Notifications e-mail" description="Choisissez les destinataires des alertes pour les nouvelles commandes." />
        <NotificationsManager initialReceivers={receivers} />
      </div>
    </AdminShell>
  );
}
