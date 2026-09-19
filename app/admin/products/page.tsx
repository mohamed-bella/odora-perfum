import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { ProductsManager } from "@/components/admin/products-manager";
import { getProducts } from "@/lib/db/products";
import { getCategories } from "@/lib/db/categories";

export const metadata: Metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories({ includeInactive: false }),
  ]);

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight sm:text-3xl">
              Products Catalogue
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Manage fragrance items, prices, inventory, and media.
            </p>
          </div>
        </div>

        {/* Products Table Card */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <ProductsManager initialProducts={products} categories={categories} />
        </div>
      </div>
    </AdminShell>
  );
}
