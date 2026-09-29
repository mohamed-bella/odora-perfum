"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ProductsTable } from "@/components/admin/products-table";
import type { StoreProduct } from "@/lib/db/products";
import type { StoreCategory } from "@/lib/db/categories";

interface ProductsManagerProps {
  initialProducts: StoreProduct[];
  categories: StoreCategory[];
}

export function ProductsManager({ initialProducts, categories }: ProductsManagerProps) {
  const router = useRouter();
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);

  function openCreate() {
    router.push("/admin/products/new");
  }

  function openEdit(product: StoreProduct) {
    router.push(`/admin/products/${product.id}/edit`);
  }

  return (
    <ProductsTable
      products={products}
      categories={categories}
      onEdit={openEdit}
      onAddNew={openCreate}
      onProductsChange={setProducts}
    />
  );
}
