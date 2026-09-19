import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { CategoryManager } from "@/components/admin/category-manager";
import { getCategories } from "@/lib/db/categories";

export const metadata: Metadata = { title: "Catégories · ODORA Admin" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategories({ includeInactive: true });

  return (
    <AdminShell>
      <CategoryManager initialCategories={categories} />
    </AdminShell>
  );
}
