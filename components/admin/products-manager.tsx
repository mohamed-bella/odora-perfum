"use client";

import { useState } from "react";

import { ProductsTable } from "@/components/admin/products-table";
import { ProductFormPanel } from "@/components/admin/product-form";
import type { StoreProduct } from "@/lib/db/products";
import type { StoreCategory } from "@/lib/db/categories";

interface ProductsManagerProps {
  initialProducts: StoreProduct[];
  categories: StoreCategory[];
}

export function ProductsManager({ initialProducts, categories }: ProductsManagerProps) {
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<StoreProduct | null>(null);

  function openCreate() {
    setEditing(null);
    setPanelOpen(true);
  }

  function openEdit(product: StoreProduct) {
    setEditing(product);
    setPanelOpen(true);
  }

  function handleSaved(saved: StoreProduct) {
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next; }
      return [saved, ...prev];
    });
  }

  return (
    <>
      <ProductsTable
        products={products}
        categories={categories}
        onEdit={openEdit}
        onAddNew={openCreate}
        onProductsChange={setProducts}
      />

      {panelOpen && (
        <ProductFormPanel
          product={editing}
          categories={categories}
          onClose={() => setPanelOpen(false)}
          onSaved={(saved) => { handleSaved(saved); }}
        />
      )}
    </>
  );
}
