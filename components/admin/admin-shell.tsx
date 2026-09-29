"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareShare,
  Package,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";

import { logoutAction } from "@/actions/auth";
import { PwaInstallButton } from "@/components/admin/pwa-install-button";

const navSections = [
  {
    label: "Vue générale",
    links: [
      { href: "/admin/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
      { href: "/admin/orders", label: "Commandes", icon: ShoppingBag },
    ],
  },
  {
    label: "Catalogue",
    links: [
      { href: "/admin/products", label: "Produits", icon: Package },
      { href: "/admin/categories", label: "Catégories", icon: Tag },
    ],
  },
  {
    label: "Relation client",
    links: [
      { href: "/admin/reviews", label: "Avis clients", icon: MessageSquareShare },
      { href: "/admin/notifications", label: "Notifications", icon: BellRing },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const current = navSections.flatMap((section) => section.links).find((link) =>
    pathname === link.href || pathname.startsWith(`${link.href}/`)
  );

  return (
    <div className="admin-app d-lg-flex">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop d-lg-none"
          onClick={() => setSidebarOpen(false)}
          aria-label="Fermer le menu"
        />
      )}
      <aside className={`admin-sidebar ${sidebarOpen ? "show" : ""}`} id="adminSidebar" aria-labelledby="adminSidebarTitle">
        <div className="admin-mobile-sidebar-header d-lg-none border-bottom border-secondary-subtle">
          <span className="fw-bold text-white" id="adminSidebarTitle">ODORA Admin</span>
          <button type="button" className="btn text-white" onClick={() => setSidebarOpen(false)} aria-label="Fermer le menu">
            <X size={20} />
          </button>
        </div>
        <Link href="/admin/dashboard" className="admin-sidebar-brand">
          <span className="admin-brand-mark" aria-hidden="true">O</span>
          <span>
            <strong className="d-block fs-5 lh-sm">ODORA</strong>
            <small className="d-block text-white-50" style={{ letterSpacing: "0.12em" }}>ADMINISTRATION</small>
          </span>
        </Link>

        <nav className="py-2" aria-label="Navigation administration">
          {navSections.map((section) => (
            <div key={section.label}>
              <p className="admin-nav-section">{section.label}</p>
              {section.links.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link key={href} href={href} onClick={() => setSidebarOpen(false)} className={`admin-nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <span className="d-block fw-bold text-white mb-1">Espace de gestion</span>
          Catalogue, commandes et relation client au même endroit.
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar d-flex align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <button type="button" className="btn btn-light border d-lg-none" onClick={() => setSidebarOpen(true)} aria-controls="adminSidebar" aria-expanded={sidebarOpen} aria-label="Ouvrir le menu">
              <Menu size={19} />
            </button>
            <div>
              <div className="admin-topbar-kicker">Administration / {current?.label ?? "ODORA"}</div>
              <div className="admin-topbar-title">{current?.label ?? "Espace de gestion"}</div>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2 gap-sm-3">
            <PwaInstallButton />
            <Link href="/" target="_blank" className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2">
              <ExternalLink size={14} />
              <span className="d-none d-sm-inline">Voir la boutique</span>
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="btn btn-light border btn-sm d-inline-flex align-items-center gap-2" title="Déconnexion">
                <LogOut size={15} />
                <span className="d-none d-md-inline">Déconnexion</span>
              </button>
            </form>
          </div>
        </header>

        <main className="admin-content container-fluid">{children}</main>
      </div>
    </div>
  );
}
