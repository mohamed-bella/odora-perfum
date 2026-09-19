import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  Boxes,
  PackageCheck,
  ShoppingBag,
  Clock,
  Package,
  Plus,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Server,
  Mail,
} from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { getProducts } from "@/lib/db/products";
import { getCategories } from "@/lib/db/categories";
import { getOrders } from "@/lib/db/orders";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Tableau de bord · Panneau d'administration" };
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  SHIPPED: "En livraison",
  DELIVERED: "Livrée & Payée",
  CANCELLED: "Annulée",
};

export default async function DashboardPage() {
  const [products, categories, orders] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories({ includeInactive: true }),
    getOrders(),
  ]);

  const stockUnits = products.reduce((s, p) => s + p.stock, 0);
  const lowStock = products.filter((p) => p.stock <= 5 && p.stock > 0).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const pendingOrders = orders.filter((o) => o.status === "PENDING").length;
  const recentOrders = orders.slice(0, 6);

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Breadcrumb / Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-300 bg-gradient-to-b from-[#fefefe] to-[#f1f3f5] px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded border border-slate-300 bg-white font-bold text-slate-700 shadow-2xs">
              ⚡
            </span>
            <div>
              <h1 className="text-base font-bold uppercase tracking-wider text-slate-900 sm:text-lg">
                Console d'administration ODORA
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                Panneau de contrôle d'administration · v2.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {process.env.USE_DEMO_DATA === "true" ? (
              <span className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                <Server className="size-3 text-slate-500" />
                <span>Mode Aperçu</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded border border-emerald-500 bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-2xs">
                <ShieldCheck className="size-3" />
                <span>Base connectée</span>
              </span>
            )}
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 rounded border border-[#b5141a] bg-gradient-to-b from-[#e52d34] to-[#b5141a] px-3 py-1 text-xs font-bold text-white shadow-xs hover:from-[#d71920] hover:to-[#9f0f15]"
            >
              <Plus className="size-3" />
              <span>Nouveau produit</span>
            </Link>
          </div>
        </div>

        {/* 4 Key Metric Widgets */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Orders Widget */}
          <div className="overflow-hidden rounded border-2 border-[#2563eb] bg-white shadow-sm">
            <div className="flex items-center justify-between bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] p-4 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
                  Total Commandes
                </p>
                <p className="text-3xl font-black">{orders.length}</p>
              </div>
              <ShoppingBag className="size-10 text-white/30" />
            </div>
            <Link
              href="/admin/orders"
              className="flex items-center justify-between bg-slate-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 transition-colors"
            >
              <span>Voir toutes les commandes</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          {/* Pending Orders Widget */}
          <div className="overflow-hidden rounded border-2 border-[#d97706] bg-white shadow-sm">
            <div className="flex items-center justify-between bg-gradient-to-b from-[#f59e0b] to-[#b45309] p-4 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-100">
                  Commandes en attente
                </p>
                <p className="text-3xl font-black">{pendingOrders}</p>
              </div>
              <Clock className="size-10 text-white/30" />
            </div>
            <Link
              href="/admin/orders"
              className="flex items-center justify-between bg-slate-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-50 transition-colors"
            >
              <span>Traiter les commandes</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          {/* Fragrances Widget */}
          <div className="overflow-hidden rounded border-2 border-[#059669] bg-white shadow-sm">
            <div className="flex items-center justify-between bg-gradient-to-b from-[#10b981] to-[#047857] p-4 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                  Parfums au catalogue
                </p>
                <p className="text-3xl font-black">{products.length}</p>
              </div>
              <Boxes className="size-10 text-white/30" />
            </div>
            <Link
              href="/admin/products"
              className="flex items-center justify-between bg-slate-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
            >
              <span>Voir les références</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          {/* Total Stock Units Widget */}
          <div className="overflow-hidden rounded border-2 border-[#7c3aed] bg-white shadow-sm">
            <div className="flex items-center justify-between bg-gradient-to-b from-[#8b5cf6] to-[#6d28d9] p-4 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-purple-100">
                  Unités en stock
                </p>
                <p className="text-3xl font-black">{stockUnits}</p>
              </div>
              <PackageCheck className="size-10 text-white/30" />
            </div>
            <Link
              href="/admin/products"
              className="flex items-center justify-between bg-slate-50 px-4 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50 transition-colors"
            >
              <span>Gérer le stock</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* Inventory Notice Alert */}
        {(lowStock > 0 || outOfStock > 0) && (
          <div className="flex items-center justify-between rounded border-2 border-amber-400 bg-[#fffbeb] p-3.5 text-xs font-bold text-amber-900 shadow-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="size-5 shrink-0 text-amber-600" />
              <span>
                [ALERTE STOCK] &nbsp;
                {outOfStock > 0 && (
                  <span className="text-red-700 font-extrabold underline mr-2">
                    {outOfStock} parfum(s) EN RUPTURE DE STOCK !
                  </span>
                )}
                {lowStock > 0 && (
                  <span>{lowStock} parfum(s) en stock faible (≤ 5 unités).</span>
                )}
              </span>
            </div>
            <Link
              href="/admin/products"
              className="rounded border border-amber-400 bg-white px-3 py-1 text-xs font-bold text-amber-900 shadow-2xs hover:bg-amber-100"
            >
              Vérifier le stock →
            </Link>
          </div>
        )}

        {/* Main Grid: Recent Orders + System Status */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Orders Panel */}
          <div className="lg:col-span-2 overflow-hidden rounded border-2 border-slate-300 bg-white shadow-sm">
            {/* Panel Header */}
            <div className="flex items-center justify-between border-b-2 border-slate-300 bg-gradient-to-b from-[#fbfbfb] to-[#eceff1] px-4 py-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="size-4 text-slate-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Commandes Clients Récentes
                </h2>
              </div>
              <Link
                href="/admin/orders"
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-2xs hover:bg-slate-100"
              >
                Toutes les commandes ({orders.length}) →
              </Link>
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                    <th className="border-r border-slate-200 px-3 py-2 text-left">N° Commande</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left">Client</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left">Ville</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left">Total</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left">Statut</th>
                    <th className="px-3 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-medium">
                        Aucune commande enregistrée pour le moment.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => {
                      const isPending = order.status === "PENDING";
                      const isDelivered = order.status === "DELIVERED";

                      return (
                        <tr
                          key={order.id}
                          className="border-b border-slate-200 odd:bg-white even:bg-[#f9fafb] hover:bg-[#fff9db] transition-colors"
                        >
                          <td className="border-r border-slate-200 px-3 py-2.5 font-mono font-bold text-slate-900">
                            #{order.orderNumber}
                          </td>
                          <td className="border-r border-slate-200 px-3 py-2.5 font-bold text-slate-800">
                            {order.customerName}
                          </td>
                          <td className="border-r border-slate-200 px-3 py-2.5 text-slate-600">
                            {order.city}
                          </td>
                          <td className="border-r border-slate-200 px-3 py-2.5 font-mono font-bold text-slate-900">
                            {formatMoney(order.total)}
                          </td>
                          <td className="border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${
                                isDelivered
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : isPending
                                  ? "border-amber-300 bg-amber-50 text-amber-800"
                                  : "border-blue-300 bg-blue-50 text-blue-800"
                              }`}
                            >
                              {STATUS_LABELS[order.status] || order.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <Link
                              href="/admin/orders"
                              className="rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-2xs hover:bg-slate-200"
                            >
                              Détails
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* System Status & Quick Actions Panel (1/3) */}
          <div className="space-y-6">
            {/* System Status Widget */}
            <div className="overflow-hidden rounded border-2 border-slate-300 bg-white shadow-sm">
              <div className="border-b-2 border-slate-300 bg-gradient-to-b from-[#fbfbfb] to-[#eceff1] px-4 py-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Server className="size-3.5 text-slate-600" />
                  <span>Diagnostics du Système</span>
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                <div className="flex items-center justify-between p-3">
                  <span className="font-semibold text-slate-600">État de la Boutique</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                    En ligne
                  </span>
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="font-semibold text-slate-600">Catégories Actives</span>
                  <span className="rounded bg-slate-100 border border-slate-300 px-2 py-0.5 font-bold font-mono text-slate-800">
                    {categories.filter((c) => c.active).length} catégories
                  </span>
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="font-semibold text-slate-600">Passerelle Email (Resend)</span>
                  <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                    <Mail className="size-3 text-emerald-600" />
                    parfumodora.com
                  </span>
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="font-semibold text-slate-600">Persistance des Données</span>
                  <span className="font-mono text-[11px] font-bold text-slate-700">
                    {process.env.USE_DEMO_DATA === "true" ? "Fichiers JSON" : "PostgreSQL"}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Widget */}
            <div className="overflow-hidden rounded border-2 border-slate-300 bg-white shadow-sm">
              <div className="border-b-2 border-slate-300 bg-gradient-to-b from-[#fbfbfb] to-[#eceff1] px-4 py-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Actions Rapides
                </h3>
              </div>
              <div className="p-3.5 space-y-2">
                <Link
                  href="/admin/products"
                  className="flex items-center justify-between rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 p-2.5 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Package className="size-4 text-[#d71920]" />
                    <span>Gérer les produits & tarifs</span>
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  href="/admin/categories"
                  className="flex items-center justify-between rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 p-2.5 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🏷️</span>
                    <span>Gérer les catégories & visuels</span>
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  href="/"
                  target="_blank"
                  className="flex items-center justify-between rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 p-2.5 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <ExternalLink className="size-4 text-blue-600" />
                    <span>Ouvrir la boutique en ligne</span>
                  </span>
                  <span>↗</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
