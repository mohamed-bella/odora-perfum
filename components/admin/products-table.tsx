"use client";

import { useTransition, useState } from "react";
import {
  ArrowUpDown, ChevronDown, ChevronUp, Eye, EyeOff,
  Pencil, Plus, Star, StarOff, Trash2, Check, X,
} from "lucide-react";

import {
  deleteProduct,
  quickUpdateStock,
  toggleProductActive,
  toggleProductFeatured,
} from "@/actions/products";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import type { StoreProduct } from "@/lib/db/products";
import type { StoreCategory } from "@/lib/db/categories";

type SortKey = "name" | "price" | "stock" | "category" | "status";
type SortDir = "asc" | "desc";

interface ProductsTableProps {
  products: StoreProduct[];
  categories: StoreCategory[];
  onEdit: (product: StoreProduct) => void;
  onAddNew: () => void;
  onProductsChange: (updater: (prev: StoreProduct[]) => StoreProduct[]) => void;
}

export function ProductsTable({ products, categories, onEdit, onAddNew, onProductsChange }: ProductsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "hidden" | "featured" | "out-of-stock">("all");
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [stockDraft, setStockDraft] = useState("");
  const [isPending, startTransition] = useTransition();

  // ── Sorting ────────────────────────────────────────────────────────────────
  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }

  // ── Filtering + sorting ────────────────────────────────────────────────────
  const visible = products
    .filter((p) => {
      if (search) {
        const q = search.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !(p.categoryName ?? "").toLowerCase().includes(q)) return false;
      }
      if (filterCategory !== "all" && p.categoryId !== filterCategory) return false;
      if (filterStatus === "active" && !p.active) return false;
      if (filterStatus === "hidden" && p.active) return false;
      if (filterStatus === "featured" && !p.featured) return false;
      if (filterStatus === "out-of-stock" && p.stock !== 0) return false;
      return true;
    })
    .sort((a, b) => {
      let val = 0;
      if (sortKey === "name") val = a.name.localeCompare(b.name);
      else if (sortKey === "price") val = a.price - b.price;
      else if (sortKey === "stock") val = a.stock - b.stock;
      else if (sortKey === "category") val = (a.categoryName ?? "").localeCompare(b.categoryName ?? "");
      else if (sortKey === "status") val = Number(b.active) - Number(a.active);
      return sortDir === "asc" ? val : -val;
    });

  // ── Stock inline edit ──────────────────────────────────────────────────────
  function beginStockEdit(p: StoreProduct) {
    setEditingStock(p.id);
    setStockDraft(String(p.stock));
  }

  function commitStockEdit(p: StoreProduct) {
    const next = parseInt(stockDraft, 10);
    if (!isNaN(next) && next !== p.stock) {
      startTransition(async () => {
        try {
          const res = await quickUpdateStock(p.id, next);
          if (res.ok) onProductsChange((prev) => prev.map((x) => x.id === p.id ? { ...x, stock: next } : x));
        } catch (err) {
          console.error("Failed to update stock", err);
        }
      });
    }
    setEditingStock(null);
  }

  // ── Toggle featured ────────────────────────────────────────────────────────
  function handleToggleFeatured(p: StoreProduct) {
    startTransition(async () => {
      try {
        const res = await toggleProductFeatured(p.id);
        if (res.ok) onProductsChange((prev) => prev.map((x) => x.id === p.id ? { ...x, featured: !x.featured } : x));
      } catch (err) {
        console.error("Failed to toggle featured", err);
      }
    });
  }

  // ── Toggle active ──────────────────────────────────────────────────────────
  function handleToggleActive(p: StoreProduct) {
    startTransition(async () => {
      try {
        const res = await toggleProductActive(p.id);
        if (res.ok) onProductsChange((prev) => prev.map((x) => x.id === p.id ? { ...x, active: !x.active } : x));
      } catch (err) {
        console.error("Failed to toggle active", err);
      }
    });
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  function handleDelete(p: StoreProduct) {
    if (!confirm(`Supprimer "${p.name}" ? Cette action est irréversible.`)) return;
    startTransition(async () => {
      try {
        const res = await deleteProduct(p.id);
        if (res.ok) onProductsChange((prev) => prev.filter((x) => x.id !== p.id));
      } catch (err) {
        console.error("Failed to delete product", err);
      }
    });
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ArrowUpDown className="ml-1 size-3 opacity-30" />;
    return sortDir === "asc" ? <ChevronUp className="ml-1 size-3 text-[#d71920]" /> : <ChevronDown className="ml-1 size-3 text-[#d71920]" />;
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-300 bg-gradient-to-b from-[#fdfdfd] to-[#f4f5f7] p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou catégorie…"
            className="h-8 w-60 rounded border border-slate-300 bg-white px-3 text-xs text-slate-800 shadow-inner outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          {/* Category filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="h-8 rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs outline-none focus:border-blue-500"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
            className="h-8 rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs outline-none focus:border-blue-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs uniquement</option>
            <option value="hidden">Masqués uniquement</option>
            <option value="featured">En vedette uniquement</option>
            <option value="out-of-stock">En rupture de stock</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500">
            {visible.length} sur {products.length} articles
          </span>
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddNew();
            }}
            className="bg-[#d71920] hover:bg-[#b5141a] text-white text-xs font-bold h-8 px-3.5 shadow-xs border border-[#b5141a]"
          >
            <Plus className="mr-1 size-3.5" /> Ajouter un produit
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded border-2 border-slate-300 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b-2 border-slate-300 bg-gradient-to-b from-[#f8f9fa] to-[#e9ecef] text-slate-800">
              <Th className="w-28 text-center">Image</Th>
              <Th sortable onClick={() => toggleSort("name")}>
                Produit <SortIcon k="name" />
              </Th>
              <Th sortable onClick={() => toggleSort("category")}>
                Catégorie <SortIcon k="category" />
              </Th>
              <Th sortable onClick={() => toggleSort("price")}>
                Prix <SortIcon k="price" />
              </Th>
              <Th sortable onClick={() => toggleSort("stock")}>
                Stock <SortIcon k="stock" />
              </Th>
              <Th sortable onClick={() => toggleSort("status")}>
                Statut <SortIcon k="status" />
              </Th>
              <Th className="text-center">En vedette</Th>
              <Th className="text-center">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-xs font-medium text-slate-400">
                  Aucun produit ne correspond à vos filtres.
                </td>
              </tr>
            ) : (
              visible.map((p) => (
                <tr
                  key={p.id}
                  className={`group border-b border-slate-200 odd:bg-white even:bg-[#f9fafb] hover:bg-[#fff9db] transition-colors ${
                    !p.active ? "opacity-60" : ""
                  }`}
                >
                  {/* Noticeably Bigger Product Image (2012 Style Framed Box) */}
                  <td className="w-28 border-r border-slate-200 px-3 py-3 text-center align-middle">
                    <div className="relative mx-auto size-20 sm:size-24 overflow-hidden rounded border border-slate-300 bg-white p-1 shadow-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-full w-full object-contain"
                        onError={(e) => {
                          const el = e.currentTarget;
                          el.onerror = null;
                          el.src = "/images/odora-bottle-real.png";
                        }}
                      />
                    </div>
                  </td>

                  {/* Name + Subtitle + Slug + Size */}
                  <td className="min-w-[200px] border-r border-slate-200 px-4 py-3 align-middle">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{p.name}</span>
                      {p.size && (
                        <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {p.size}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-slate-600 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5">
                        /{p.slug}
                      </span>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="border-r border-slate-200 px-4 py-3 align-middle whitespace-nowrap">
                    <span className="inline-block rounded border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                      {p.categoryName ?? "Non catégorisé"}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="border-r border-slate-200 px-4 py-3 align-middle whitespace-nowrap">
                    <p className="font-mono text-sm font-bold text-slate-900">
                      {formatMoney(p.price)}
                    </p>
                    {p.compareAtPrice && (
                      <p className="font-mono text-[11px] text-slate-400 line-through">
                        {formatMoney(p.compareAtPrice)}
                      </p>
                    )}
                  </td>

                  {/* Stock — inline editable */}
                  <td className="border-r border-slate-200 px-4 py-3 align-middle whitespace-nowrap">
                    {editingStock === p.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          autoFocus
                          type="number"
                          min="0"
                          value={stockDraft}
                          onChange={(e) => setStockDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              commitStockEdit(p);
                            }
                            if (e.key === "Escape") {
                              e.preventDefault();
                              setEditingStock(null);
                            }
                          }}
                          className="w-16 rounded border border-blue-500 px-2 py-1 text-xs font-bold outline-none ring-1 ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            commitStockEdit(p);
                          }}
                          className="rounded border border-emerald-400 bg-emerald-50 p-1 text-emerald-700 hover:bg-emerald-100"
                          title="Enregistrer le stock"
                        >
                          <Check className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setEditingStock(null);
                          }}
                          className="rounded border border-slate-300 bg-slate-50 p-1 text-slate-600 hover:bg-slate-100"
                          title="Annuler"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          beginStockEdit(p);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs font-bold transition-all hover:border-slate-400 ${
                          p.stock === 0
                            ? "border-red-300 bg-red-50 text-red-700"
                            : p.stock <= 5
                            ? "border-amber-300 bg-amber-50 text-amber-800"
                            : "border-slate-300 bg-slate-50 text-slate-800"
                        }`}
                        title="Cliquer pour modifier le stock"
                      >
                        <span>{p.stock} unités</span>
                        <Pencil className="size-2.5 text-slate-400 opacity-60 group-hover:opacity-100" />
                      </button>
                    )}
                  </td>

                  {/* Status */}
                  <td className="border-r border-slate-200 px-4 py-3 align-middle whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleToggleActive(p);
                      }}
                      disabled={isPending}
                      title={p.active ? "Cliquer pour masquer" : "Cliquer pour activer"}
                    >
                      {p.active ? (
                        <span className="inline-flex items-center gap-1 rounded border border-emerald-400 bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 shadow-2xs hover:bg-emerald-200 cursor-pointer">
                          <Eye className="size-3" /> Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 shadow-2xs hover:bg-slate-200 cursor-pointer">
                          <EyeOff className="size-3" /> Masqué
                        </span>
                      )}
                    </button>
                  </td>

                  {/* Featured */}
                  <td className="border-r border-slate-200 px-3 py-3 text-center align-middle">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleToggleFeatured(p);
                      }}
                      disabled={isPending}
                      title={p.featured ? "En vedette sur l'accueil" : "Non mis en avant"}
                      className={`rounded p-1.5 transition-colors cursor-pointer ${
                        p.featured
                          ? "text-amber-500 hover:text-amber-600"
                          : "text-slate-300 hover:text-amber-400"
                      }`}
                    >
                      {p.featured ? <Star className="size-4.5 fill-current" /> : <StarOff className="size-4.5" />}
                    </button>
                  </td>

                  {/* Action Buttons */}
                  <td className="px-4 py-3 align-middle text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onEdit(p);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-200 hover:border-slate-400 cursor-pointer"
                        title="Modifier le produit"
                      >
                        <Pencil className="size-3" />
                        <span>Modifier</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDelete(p);
                        }}
                        disabled={isPending}
                        className="inline-flex items-center gap-1 rounded border border-red-300 bg-gradient-to-b from-white to-red-50 px-2.5 py-1 text-xs font-bold text-red-700 shadow-2xs hover:bg-red-100 hover:border-red-400 cursor-pointer"
                        title="Supprimer le produit"
                      >
                        <Trash2 className="size-3" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({
  children,
  sortable,
  onClick,
  className = "",
}: {
  children?: React.ReactNode;
  sortable?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <th
      onClick={sortable ? onClick : undefined}
      className={`border-r border-slate-300 last:border-r-0 px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-700 select-none ${
        sortable ? "cursor-pointer hover:bg-slate-200/80 hover:text-black" : ""
      } ${className}`}
    >
      <span className="flex items-center">{children}</span>
    </th>
  );
}
