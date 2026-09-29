import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { getCategories } from "@/lib/db/categories";

export const metadata: Metadata = { title: "Nouveau produit" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await getCategories({ includeInactive: false });

  return (
    <AdminShell>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Nouveau produit"
        description="Ajoutez le parfum, ses images, son prix et sa disponibilité."
      />
      <ProductForm product={null} categories={categories} />
    </AdminShell>
  );
}
