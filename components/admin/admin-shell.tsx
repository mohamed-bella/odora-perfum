"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  LogOut,
  Package,
  Tag,
  MessageSquareShare,
  ShoppingBag,
  BellRing,
  ExternalLink,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { PwaInstallButton } from "@/components/admin/pwa-install-button";

const navLinks = [
  {
    href: "/admin/dashboard",
    label: "Tableau de bord",
    icon: LayoutDashboard,
    bg: "bg-[#eef4ff]",
    border: "border-[#c7dbfd]",
    text: "text-[#1e40af]",
    iconBg: "bg-[#2563eb] text-white",
  },
  {
    href: "/admin/orders",
    label: "Commandes",
    icon: ShoppingBag,
    bg: "bg-[#ecfdf5]",
    border: "border-[#a7f3d0]",
    text: "text-[#065f46]",
    iconBg: "bg-[#059669] text-white",
  },
  {
    href: "/admin/products",
    label: "Produits",
    icon: Package,
    bg: "bg-[#faf5ff]",
    border: "border-[#e9d5ff]",
    text: "text-[#6b21a8]",
    iconBg: "bg-[#9333ea] text-white",
  },
  {
    href: "/admin/categories",
    label: "Catégories",
    icon: Tag,
    bg: "bg-[#fffbeb]",
    border: "border-[#fde68a]",
    text: "text-[#92400e]",
    iconBg: "bg-[#d97706] text-white",
  },
  {
    href: "/admin/reviews",
    label: "Avis clients",
    icon: MessageSquareShare,
    bg: "bg-[#fff1f2]",
    border: "border-[#fecdd3]",
    text: "text-[#9f1239]",
    iconBg: "bg-[#e11d48] text-white",
  },
  {
    href: "/admin/notifications",
    label: "Alertes",
    icon: BellRing,
    bg: "bg-[#f0f9ff]",
    border: "border-[#bae6fd]",
    text: "text-[#075985]",
    iconBg: "bg-[#0284c7] text-white",
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-slate-900">
      {/* Top Header Bar */}
      <header className="border-b border-slate-200 bg-white shadow-2xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789860230/odora-logo_rkadjy.png"
                alt="ODORA"
                className="h-8 w-auto object-contain"
              />
              <span className="rounded bg-black px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <PwaInstallButton />

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-black"
            >
              <ExternalLink className="size-3.5 text-slate-500" />
              <span>Voir la boutique</span>
            </Link>

            <form action={logoutAction}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer h-8 rounded-lg"
              >
                <LogOut className="mr-1.5 size-3.5" />
                Déconnexion
              </Button>
            </form>
          </div>
        </div>

        {/* Top Rounded Little Cards with Distinct Background Colors */}
        <div className="border-t border-slate-100 bg-white/70 px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <nav
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6"
              aria-label="Admin Navigation"
            >
              {navLinks.map(({ href, label, icon: Icon, bg, border, text, iconBg }) => {
                const isActive =
                  pathname === href || (href !== "/admin/dashboard" && pathname?.startsWith(href));

                return (
                  <Link
                    key={href}
                    href={href}
                    className={`group flex items-center gap-2.5 rounded-xl border p-2.5 transition-all duration-200 ${bg} ${border} ${
                      isActive
                        ? "shadow-md ring-2 ring-black/20 scale-[1.02]"
                        : "shadow-2xs hover:-translate-y-0.5 hover:shadow-md"
                    }`}
                  >
                    <div
                      className={`flex size-8 shrink-0 items-center justify-center rounded-lg shadow-2xs transition-transform group-hover:scale-105 ${iconBg}`}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-xs font-bold ${text}`}>
                        {label}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Page Content Area with Clean White Cards on Grey Background */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
