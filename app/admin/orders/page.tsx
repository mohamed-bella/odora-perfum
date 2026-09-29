import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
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
      <div>
        <AdminPageHeader title={`Commandes (${orders.length})`} description="Suivez les livraisons, changez les statuts et contactez les clients." />
        <OrdersManager initialOrders={orders} />
      </div>
    </AdminShell>
  );
}
