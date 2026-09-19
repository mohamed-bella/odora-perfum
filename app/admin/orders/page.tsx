import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { OrdersManager } from "@/components/admin/orders-manager";
import { getOrders } from "@/lib/db/orders";

export const metadata: Metadata = {
  title: "Gestion des Commandes · ODORA Admin",
};

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = getOrders();

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight sm:text-3xl">
              Commandes ({orders.length})
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Suivez les commandes avec paiement à la livraison, gérez les statuts et contactez directement les clients.
            </p>
          </div>
        </div>

        <OrdersManager initialOrders={orders} />
      </div>
    </AdminShell>
  );
}
