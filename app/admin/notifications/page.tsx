import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { NotificationsManager } from "@/components/admin/notifications-manager";
import { getNotificationReceivers } from "@/lib/db/notifications";

export const metadata: Metadata = {
  title: "Email Notifications & Receivers · ODORA Admin",
};

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const receivers = getNotificationReceivers({ includeInactive: true });

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight sm:text-3xl">
              Email Notifications
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Configure email recipients for instant order alerts via Resend.
            </p>
          </div>
        </div>

        <NotificationsManager initialReceivers={receivers} />
      </div>
    </AdminShell>
  );
}
