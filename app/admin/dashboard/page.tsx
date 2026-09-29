import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Boxes,
  Clock3,
  MessageSquareShare,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  TriangleAlert,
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
  DELIVERED: "Livrée & payée",
  CANCELLED: "Annulée",
};

const STATUS_CLASSES: Record<string, string> = {
  PENDING: "text-bg-warning",
  CONFIRMED: "text-bg-primary",
  SHIPPED: "text-bg-info",
  DELIVERED: "text-bg-success",
  CANCELLED: "text-bg-secondary",
};

export default async function DashboardPage() {
  const [products, categories, orders] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories({ includeInactive: true }),
    getOrders(),
  ]);

  const stockUnits = products.reduce((total, product) => total + product.stock, 0);
  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
  const outOfStock = products.filter((product) => product.stock === 0).length;
  const pendingOrders = orders.filter((order) => order.status === "PENDING").length;
  const recentOrders = orders.slice(0, 6);

  const stats = [
    { label: "Commandes", value: orders.length, detail: "Toutes les commandes", href: "/admin/orders", icon: ShoppingBag },
    { label: "À traiter", value: pendingOrders, detail: "Commandes en attente", href: "/admin/orders", icon: Clock3 },
    { label: "Parfums", value: products.length, detail: "Références du catalogue", href: "/admin/products", icon: Boxes },
    { label: "Stock total", value: stockUnits, detail: "Flacons disponibles", href: "/admin/products", icon: PackageCheck },
  ];

  const quickLinks = [
    { label: "Ajouter un parfum", href: "/admin/products/new", icon: Plus },
    { label: "Voir les commandes", href: "/admin/orders", icon: ShoppingBag },
    { label: `Catégories (${categories.length})`, href: "/admin/categories", icon: Tag },
    { label: "Avis clients", href: "/admin/reviews", icon: MessageSquareShare },
    { label: "Notifications", href: "/admin/notifications", icon: BellRing },
  ];

  return (
    <AdminShell>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
        <div>
          <p className="text-uppercase fw-bold mb-2" style={{ color: "#8b1e24", fontSize: 11, letterSpacing: "0.13em" }}>Vue générale</p>
          <h1 className="h2 fw-bold mb-1">Tableau de bord</h1>
          <p className="admin-muted small mb-0">L'essentiel de votre boutique en un coup d'œil.</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className={`badge rounded-pill px-3 py-2 ${process.env.USE_DEMO_DATA === "true" ? "text-bg-secondary" : "text-bg-success"}`}>
            <ShieldCheck size={13} className="me-1" aria-hidden="true" />
            {process.env.USE_DEMO_DATA === "true" ? "Mode aperçu" : "Base connectée"}
          </span>
          <Link href="/admin/products/new" className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2 px-3 py-2">
            <Plus size={16} /> Nouveau produit
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {stats.map(({ label, value, detail, href, icon: Icon }) => (
          <div className="col-12 col-sm-6 col-xl-3" key={label}>
            <Link href={href} className="admin-stat-card d-flex flex-column p-4 text-decoration-none text-reset">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="admin-stat-icon"><Icon aria-hidden="true" /></div>
                <ArrowRight size={16} className="admin-muted" aria-hidden="true" />
              </div>
              <p className="admin-muted small fw-semibold mb-1">{label}</p>
              <strong className="fs-2 lh-1 mb-2">{value.toLocaleString("fr-FR")}</strong>
              <span className="admin-muted" style={{ fontSize: 12 }}>{detail}</span>
            </Link>
          </div>
        ))}
      </div>

      {(lowStock > 0 || outOfStock > 0) && (
        <div className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4" role="alert">
          <div className="d-flex align-items-center gap-2">
            <TriangleAlert size={19} aria-hidden="true" />
            <span><strong>Stock à surveiller :</strong> {outOfStock} en rupture, {lowStock} à 5 unités ou moins.</span>
          </div>
          <Link href="/admin/products" className="alert-link">Gérer le stock <ArrowRight size={14} className="d-inline" /></Link>
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <section className="admin-panel h-100 overflow-hidden" aria-labelledby="recentOrdersTitle">
            <div className="admin-panel-header d-flex align-items-center justify-content-between gap-3">
              <div>
                <h2 className="admin-panel-title" id="recentOrdersTitle">Commandes récentes</h2>
                <p className="admin-muted small mb-0 mt-1">Les dernières ventes de la boutique</p>
              </div>
              <Link href="/admin/orders" className="btn btn-outline-secondary btn-sm">Tout voir</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead><tr><th className="ps-4 py-3">Commande</th><th>Client</th><th>Ville</th><th>Total</th><th>Statut</th><th className="pe-4 text-end">Action</th></tr></thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr><td colSpan={6} className="text-center admin-muted py-5">Aucune commande pour le moment.</td></tr>
                  ) : recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="ps-4 fw-bold small">#{order.orderNumber}</td>
                      <td className="small">{order.customerName}</td>
                      <td className="small">{order.city}</td>
                      <td className="small fw-bold">{formatMoney(order.total)}</td>
                      <td><span className={`badge rounded-pill ${STATUS_CLASSES[order.status] ?? "text-bg-secondary"}`}>{STATUS_LABELS[order.status] ?? order.status}</span></td>
                      <td className="pe-4 text-end"><Link href="/admin/orders" className="btn btn-light border btn-sm" aria-label={`Voir la commande ${order.orderNumber}`}><ArrowRight size={15} /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <section className="admin-panel h-100" aria-labelledby="quickActionsTitle">
            <div className="admin-panel-header">
              <h2 className="admin-panel-title" id="quickActionsTitle">Accès rapides</h2>
              <p className="admin-muted small mb-0 mt-1">Vos tâches courantes</p>
            </div>
            <div className="p-3">
              {quickLinks.map(({ label, href, icon: Icon }) => (
                <Link key={label} href={href} className="d-flex align-items-center gap-3 p-3 rounded-3 text-decoration-none text-dark border-bottom">
                  <span className="admin-stat-icon" style={{ width: 36, height: 36, borderRadius: 10 }}><Icon size={17} aria-hidden="true" /></span>
                  <span className="small fw-semibold flex-grow-1">{label}</span>
                  <ArrowRight size={15} className="admin-muted" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
