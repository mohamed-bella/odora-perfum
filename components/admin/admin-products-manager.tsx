"use client";

import { useMemo, useState } from "react";
import {
  PackagePlus,
  Plus,
  Search,
  X,
} from "lucide-react";

import { AdminProductCard } from "@/components/admin/admin-product-card";
import { EditProductDialog } from "@/components/admin/edit-product-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StoreProduct } from "@/lib/db/products";

type AdminProductsManagerProps = {
  initialProducts: StoreProduct[];
};

export function AdminProductsManager({
  initialProducts,
}: AdminProductsManagerProps) {
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "featured" | "low-stock" | "out-of-stock" | "hidden"
  >("all");
  const [sortBy, setSortBy] = useState<
    "default" | "price-asc" | "price-desc" | "stock-asc" | "stock-desc" | "name-asc"
  >("default");

  // Modal dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<StoreProduct | null>(null);

  // Extract all distinct category names
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.categoryName) set.add(p.categoryName);
    });
    return Array.from(set);
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = product.name?.toLowerCase().includes(q);
          const matchesSubtitle = product.subtitle?.toLowerCase().includes(q);
          const matchesCategory = product.categoryName?.toLowerCase().includes(q);
          const matchesDesc = product.description?.toLowerCase().includes(q);
          const matchesNotes = [
            ...(product.topNotes || []),
            ...(product.heartNotes || []),
            ...(product.baseNotes || []),
          ].some((n) => n.toLowerCase().includes(q));
          if (!matchesName && !matchesSubtitle && !matchesCategory && !matchesDesc && !matchesNotes) {
            return false;
          }
        }

        // Category filter
        if (selectedCategory !== "all" && product.categoryId !== selectedCategory) {
          return false;
        }

        // Status filter
        if (statusFilter === "featured" && !product.featured) return false;
        if (statusFilter === "low-stock" && (product.stock > 5 || product.stock === 0)) return false;
        if (statusFilter === "out-of-stock" && product.stock > 0) return false;
        if (statusFilter === "hidden" && product.active !== false) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "stock-asc") return a.stock - b.stock;
        if (sortBy === "stock-desc") return b.stock - a.stock;
        if (sortBy === "name-asc") return a.name.localeCompare(b.name);
        return 0;
      });
  }, [products, searchQuery, selectedCategory, statusFilter, sortBy]);

  // Handlers for modal
  function handleOpenCreate() {
    setEditingProduct(null);
    setDialogOpen(true);
  }

  function handleOpenEdit(product: StoreProduct) {
    setEditingProduct(product);
    setDialogOpen(true);
  }

  function handleSavedProduct(saved: StoreProduct) {
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  }

  function handleDeletedProduct(productId: string) {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }

  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const featuredCount = products.filter((p) => p.featured).length;

  return (
    <div className="space-y-6">
      {/* Action Bar Header */}
      <div className="flex flex-col gap-4 border-b border-black/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="display-title text-3xl font-bold text-black">Fragrances Collection</h2>
            <Badge variant="secondary" className="font-semibold">
              {products.length} perfumes
            </Badge>
          </div>
          <p className="mt-1 text-xs text-black/50">
            View, edit images, update notes, adjust stock and manage fragrance cards in real time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            onClick={handleOpenCreate}
            className="bg-[#d71920] hover:bg-[#b5141a] text-white shadow-sm font-semibold"
          >
            <Plus className="mr-1.5 size-4" /> Add New Fragrance
          </Button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded border border-black/10 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-black/40" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search perfumes by title, accords, category, or olfactory notes..."
              className="pl-10 text-xs sm:text-sm bg-[#faf9f6]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-black/50 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-9 rounded border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
            >
              <option value="default">Default order</option>
              <option value="name-asc">Name (A — Z)</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="stock-asc">Stock: Low to High</option>
              <option value="stock-desc">Stock: High to Low</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-3">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-black/40 mr-1">
              Category:
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded px-2.5 py-1 text-xs transition-colors ${
                selectedCategory === "all"
                  ? "bg-black text-white font-semibold"
                  : "bg-[#f2efe9] text-black/70 hover:bg-[#e8e4dc]"
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded px-2.5 py-1 text-xs transition-colors ${
                  selectedCategory === cat
                    ? "bg-black text-white font-semibold"
                    : "bg-[#f2efe9] text-black/70 hover:bg-[#e8e4dc]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-black/40 mr-1">
              Status:
            </span>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`rounded px-2.5 py-1 text-xs ${
                statusFilter === "all"
                  ? "bg-[#171611] text-white font-semibold"
                  : "bg-[#f2efe9] text-black/70 hover:bg-[#e8e4dc]"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("featured")}
              className={`rounded px-2.5 py-1 text-xs ${
                statusFilter === "featured"
                  ? "bg-[#d71920] text-white font-semibold"
                  : "bg-[#f2efe9] text-black/70 hover:bg-[#e8e4dc]"
              }`}
            >
              Featured ({featuredCount})
            </button>
            {lowStockCount > 0 && (
              <button
                type="button"
                onClick={() => setStatusFilter("low-stock")}
                className={`rounded px-2.5 py-1 text-xs ${
                  statusFilter === "low-stock"
                    ? "bg-amber-600 text-white font-semibold"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                Low stock ({lowStockCount})
              </button>
            )}
            {outOfStockCount > 0 && (
              <button
                type="button"
                onClick={() => setStatusFilter("out-of-stock")}
                className={`rounded px-2.5 py-1 text-xs ${
                  statusFilter === "out-of-stock"
                    ? "bg-red-700 text-white font-semibold"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                Sold out ({outOfStockCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Perfume Cards Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => (
            <AdminProductCard
              key={product.id}
              product={product}
              onEdit={handleOpenEdit}
              onDeleted={handleDeletedProduct}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded border border-dashed border-black/20 bg-white/50 p-12 text-center">
          <PackagePlus className="size-12 text-black/30" />
          <h3 className="display-title mt-3 text-xl font-bold">No fragrances match your filters</h3>
          <p className="mt-1 text-xs text-black/50 max-w-sm">
            Try adjusting your search query, clearing your filters, or create a brand new fragrance card.
          </p>
          <div className="mt-5 flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setStatusFilter("all");
              }}
            >
              Reset filters
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleOpenCreate}
              className="bg-[#d71920] hover:bg-[#b5141a] text-white"
            >
              <Plus className="mr-1.5 size-4" /> Add Fragrance
            </Button>
          </div>
        </div>
      )}

      {/* Edit & Create Modal Dialog */}
      <EditProductDialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        product={editingProduct}
        onSaved={handleSavedProduct}
      />
    </div>
  );
}
