import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProductsManager } from "@/components/admin/products-manager";
import { getProducts } from "@/lib/db/products";
import { getCategories } from "@/lib/db/categories";

export const metadata: Metadata = { title: "Produits" };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories({ includeInactive: false }),
  ]);

  return (
    <AdminShell>
      <div>
        <AdminPageHeader eyebrow="Catalogue" title="Produits" description="Recherchez, triez et gérez les parfums, les prix et les stocks." />
        <div className="admin-panel p-3 p-md-4">
          <ProductsManager initialProducts={products} categories={categories} />
        </div>
      </div>
    </AdminShell>
  );
}
