import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { getCategories } from "@/lib/db/categories";
import { getProductById } from "@/lib/db/products";

export const metadata: Metadata = { title: "Modifier le produit" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getCategories({ includeInactive: false }),
  ]);

  if (!product) notFound();

  return (
    <AdminShell>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Modifier le produit"
        description={`Mettez à jour ${product.name}, puis enregistrez les modifications.`}
      />
      <ProductForm product={product} categories={categories} />
    </AdminShell>
  );
}
