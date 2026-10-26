"use client";

import { useCallback, useEffect, useMemo, useRef, useTransition, useState } from "react";
import {
  ArrowUpDown, ChevronDown, ChevronUp, Eye, EyeOff,
  Pencil, Plus, Star, StarOff, Trash2, Check, X, MoreHorizontal, Layers3,
} from "lucide-react";

import {
  bulkUpdateProducts,
  deleteProduct,
  quickUpdateStock,
  toggleProductActive,
  toggleProductFeatured,
  type BulkProductOperation,
} from "@/actions/products";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import type { StoreProduct } from "@/lib/db/products";
import type { StoreCategory } from "@/lib/db/categories";
import { JQueryProductSearch } from "@/components/admin/jquery-product-search";

type SortKey = "name" | "price" | "stock" | "category" | "status";
type SortDir = "asc" | "desc";
type BulkActionKey =
  | "activate"
  | "hide"
  | "feature"
  | "unfeature"
  | "set-stock"
  | "add-stock"
  | "remove-stock"
  | "set-category"
  | "delete";
const PAGE_SIZE = 24;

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
  const [page, setPage] = useState(1);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [stockDraft, setStockDraft] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [bulkAction, setBulkAction] = useState<BulkActionKey>("activate");
  const [bulkValue, setBulkValue] = useState("0");
  const [bulkCategoryId, setBulkCategoryId] = useState("");
  const [bulkFeedback, setBulkFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const pageSelectionRef = useRef<HTMLInputElement>(null);
  const productNames = useMemo(() => products.map((product) => product.name), [products]);
  const categoryLabels = useCallback((product: StoreProduct) => {
    const ids = product.categoryIds?.length
      ? product.categoryIds
      : product.categoryId
        ? [product.categoryId]
        : [];
    const labels = ids
      .map((id) => categories.find((category) => category.id === id)?.name)
      .filter((name): name is string => Boolean(name));

    return labels.length > 0 ? labels : product.categoryName ? [product.categoryName] : [];
  }, [categories]);
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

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
        const matchesCategory = categoryLabels(p).some((category) => category.toLowerCase().includes(q));
        if (!p.name.toLowerCase().includes(q) && !matchesCategory) return false;
      }
      if (
        filterCategory !== "all" &&
        p.categoryId !== filterCategory &&
        !p.categoryIds?.includes(filterCategory)
      ) return false;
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
      else if (sortKey === "category") val = categoryLabels(a).join(", ").localeCompare(categoryLabels(b).join(", "));
      else if (sortKey === "status") val = Number(b.active) - Number(a.active);
      return sortDir === "asc" ? val : -val;
    });
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageProducts = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selectedOnPage = pageProducts.filter((product) => selectedIds.has(product.id)).length;
  const allPageSelected = pageProducts.length > 0 && selectedOnPage === pageProducts.length;
  const somePageSelected = selectedOnPage > 0 && !allPageSelected;
  const allFilteredSelected = visible.length > 0 && visible.every((product) => selectedIds.has(product.id));
  const needsStockValue = bulkAction === "set-stock" || bulkAction === "add-stock" || bulkAction === "remove-stock";

  useEffect(() => {
    if (pageSelectionRef.current) {
      pageSelectionRef.current.indeterminate = somePageSelected;
    }
  }, [somePageSelected]);

  // ── Bulk selection + actions ──────────────────────────────────────────────
  function toggleProductSelection(productId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  }

  function toggleCurrentPageSelection() {
    setSelectedIds((current) => {
      const next = new Set(current);
      const shouldSelect = !pageProducts.every((product) => next.has(product.id));
      pageProducts.forEach((product) => {
        if (shouldSelect) next.add(product.id);
        else next.delete(product.id);
      });
      return next;
    });
  }

  function selectAllFilteredProducts() {
    setSelectedIds(new Set(visible.map((product) => product.id)));
  }

  function applyBulkAction() {
    if (selectedIds.size === 0 || isPending) return;

    let operation: BulkProductOperation;
    if (bulkAction === "activate") operation = { type: "set-active", active: true };
    else if (bulkAction === "hide") operation = { type: "set-active", active: false };
    else if (bulkAction === "feature") operation = { type: "set-featured", featured: true };
    else if (bulkAction === "unfeature") operation = { type: "set-featured", featured: false };
    else if (bulkAction === "set-category") operation = { type: "set-category", categoryId: bulkCategoryId || null };
    else if (bulkAction === "delete") operation = { type: "delete" };
    else {
      const amount = Number.parseInt(bulkValue, 10);
      if (!Number.isInteger(amount) || amount < 0 || amount > 999_999) {
        setBulkFeedback({ kind: "error", message: "Saisissez une quantité valide entre 0 et 999 999." });
        return;
      }
      if (bulkAction === "set-stock") operation = { type: "set-stock", stock: amount };
      else operation = { type: "adjust-stock", delta: bulkAction === "add-stock" ? amount : -amount };
    }

    const count = selectedIds.size;
    if (operation.type === "delete" && !confirm(`Supprimer définitivement ${count} produit${count > 1 ? "s" : ""} ?`)) {
      return;
    }

    const ids = [...selectedIds];
    setBulkFeedback(null);
    startTransition(async () => {
      try {
        const result = await bulkUpdateProducts(ids, operation);
        if (!result.ok) {
          setBulkFeedback({ kind: "error", message: result.message });
          return;
        }

        const selected = new Set(ids);
        const categoryName = operation.type === "set-category"
          ? categories.find((category) => category.id === operation.categoryId)?.name ?? null
          : null;

        onProductsChange((current) => {
          if (operation.type === "delete") return current.filter((product) => !selected.has(product.id));
          return current.map((product) => {
            if (!selected.has(product.id)) return product;
            switch (operation.type) {
              case "set-stock":
                return { ...product, stock: operation.stock };
              case "adjust-stock":
                return { ...product, stock: Math.max(0, product.stock + operation.delta) };
              case "set-active":
                return { ...product, active: operation.active };
              case "set-featured":
                return { ...product, featured: operation.featured };
              case "set-category":
                return {
                  ...product,
                  categoryId: operation.categoryId,
                  categoryIds: operation.categoryId ? [operation.categoryId] : [],
                  categoryName,
                };
            }
          });
        });
        setSelectedIds(new Set());
        setBulkFeedback({ kind: "success", message: result.message });
      } catch (error) {
        console.error("Failed to apply bulk product action", error);
        setBulkFeedback({ kind: "error", message: "Une erreur est survenue pendant la mise à jour groupée." });
      }
    });
  }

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
        if (res.ok) {
          onProductsChange((prev) => prev.filter((x) => x.id !== p.id));
          setSelectedIds((current) => {
            const next = new Set(current);
            next.delete(p.id);
            return next;
          });
        }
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
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 border bg-light p-3">
        <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
          <JQueryProductSearch value={search} onChange={handleSearchChange} names={productNames} />
          {/* Category filter */}
          <select
            value={filterCategory}
            onChange={(e) => { setFilterCategory(e.target.value); setPage(1); }}
            aria-label="Filtrer par catégorie"
            className="form-select form-select-sm w-auto"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value as typeof filterStatus); setPage(1); }}
            aria-label="Filtrer par statut"
            className="form-select form-select-sm w-auto"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs uniquement</option>
            <option value="hidden">Masqués uniquement</option>
            <option value="featured">En vedette uniquement</option>
            <option value="out-of-stock">En rupture de stock</option>
          </select>
        </div>

        <div className="d-flex align-items-center gap-3">
          <span className="small fw-semibold text-secondary text-nowrap">
            {visible.length} / {products.length} produits
          </span>
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddNew();
            }}
            className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1 text-nowrap"
          >
            <Plus className="size-3.5" /> Ajouter un produit
          </Button>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <section
          className="rounded-3 border border-[#8f1d2c] bg-[#fff5f6] p-3 shadow-sm"
          aria-label="Actions groupées sur les produits"
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom border-danger-subtle pb-3 mb-3">
            <div className="d-flex align-items-center gap-2 fw-bold text-[#68101d]">
              <Layers3 className="size-4" aria-hidden="true" />
              {selectedIds.size} produit{selectedIds.size > 1 ? "s" : ""} sélectionné{selectedIds.size > 1 ? "s" : ""}
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={selectAllFilteredProducts}
                disabled={allFilteredSelected}
              >
                Sélectionner les {visible.length} résultats filtrés
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setSelectedIds(new Set())}
              >
                Effacer la sélection
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-end gap-2">
            <div>
              <label htmlFor="bulk-product-action" className="form-label mb-1 small fw-bold">Action groupée</label>
              <select
                id="bulk-product-action"
                value={bulkAction}
                onChange={(event) => {
                  setBulkAction(event.target.value as BulkActionKey);
                  setBulkFeedback(null);
                }}
                className="form-select form-select-sm"
              >
                <option value="activate">Activer les produits</option>
                <option value="hide">Masquer les produits</option>
                <option value="feature">Mettre en vedette</option>
                <option value="unfeature">Retirer de la vedette</option>
                <option value="set-stock">Définir le stock</option>
                <option value="add-stock">Ajouter au stock</option>
                <option value="remove-stock">Retirer du stock</option>
                <option value="set-category">Changer la catégorie</option>
                <option value="delete">Supprimer définitivement</option>
              </select>
            </div>

            {needsStockValue && (
              <div>
                <label htmlFor="bulk-stock-value" className="form-label mb-1 small fw-bold">Quantité</label>
                <input
                  id="bulk-stock-value"
                  type="number"
                  min="0"
                  max="999999"
                  step="1"
                  inputMode="numeric"
                  value={bulkValue}
                  onChange={(event) => setBulkValue(event.target.value)}
                  className="form-control form-control-sm"
                  style={{ width: 130 }}
                />
              </div>
            )}

            {bulkAction === "set-category" && (
              <div>
                <label htmlFor="bulk-category" className="form-label mb-1 small fw-bold">Nouvelle catégorie</label>
                <select
                  id="bulk-category"
                  value={bulkCategoryId}
                  onChange={(event) => setBulkCategoryId(event.target.value)}
                  className="form-select form-select-sm"
                >
                  <option value="">Sans catégorie</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              className={`btn btn-sm ${bulkAction === "delete" ? "btn-danger" : "btn-primary"}`}
              onClick={applyBulkAction}
              disabled={isPending}
            >
              {isPending ? "Application…" : "Appliquer"}
            </button>
          </div>
        </section>
      )}

      {bulkFeedback && (
        <div
          role="status"
          className={`alert py-2 px-3 mb-0 ${bulkFeedback.kind === "success" ? "alert-success" : "alert-danger"}`}
        >
          {bulkFeedback.message}
        </div>
      )}

      {/* Table */}
      <div className="table-responsive rounded-3 border bg-white">
        <table className="table table-hover align-middle text-xs">
          <thead>
            <tr className="border-b-2 border-slate-300 bg-gradient-to-b from-[#f8f9fa] to-[#e9ecef] text-slate-800">
              <th className="w-12 border-r border-slate-300 px-3 py-3 text-center">
                <input
                  ref={pageSelectionRef}
                  type="checkbox"
                  className="form-check-input m-0 cursor-pointer"
                  checked={allPageSelected}
                  onChange={toggleCurrentPageSelection}
                  aria-label={`Sélectionner les ${pageProducts.length} produits de cette page`}
                />
              </th>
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
              <Th className="text-center">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center text-xs font-medium text-slate-400">
                  Aucun produit ne correspond à vos filtres.
                </td>
              </tr>
            ) : (
              pageProducts.map((p) => (
                <tr
                  key={p.id}
                  className={`group border-b border-slate-200 hover:bg-[#fff9db] transition-colors ${
                    selectedIds.has(p.id) ? "bg-[#fff0f1]" : "odd:bg-white even:bg-[#f9fafb]"
                  } ${
                    !p.active ? "opacity-60" : ""
                  }`}
                >
                  <td className="w-12 border-r border-slate-200 px-3 py-3 text-center align-middle">
                    <input
                      type="checkbox"
                      className="form-check-input m-0 cursor-pointer"
                      checked={selectedIds.has(p.id)}
                      onChange={() => toggleProductSelection(p.id)}
                      aria-label={`Sélectionner ${p.name}`}
                    />
                  </td>
                  {/* Noticeably Bigger Product Image (2012 Style Framed Box) */}
                  <td className="w-28 border-r border-slate-200 px-3 py-3 text-center align-middle">
                    <div className="relative mx-auto size-20 sm:size-24 overflow-hidden rounded border border-slate-300 bg-white p-1 shadow-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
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
                    {(() => {
                      const labels = categoryLabels(p);
                      return labels.length > 0 ? (
                        <div className="flex max-w-52 flex-wrap gap-1">
                          {labels.slice(0, 2).map((label) => (
                            <span key={label} className="inline-block rounded border border-slate-300 bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 shadow-2xs">
                              {label}
                            </span>
                          ))}
                          {labels.length > 2 ? (
                            <span className="inline-block rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-600">
                              +{labels.length - 2}
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="inline-block rounded border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                          Non catégorisé
                        </span>
                      );
                    })()}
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

                  {/* All row actions in one compact dropdown */}
                  <td className="px-4 py-3 align-middle text-center">
                    <details className="admin-actions-menu mx-auto">
                      <summary className="btn btn-primary btn-sm d-inline-flex align-items-center justify-content-center gap-2">
                        <MoreHorizontal className="size-4" /> Actions
                      </summary>
                      <div className="admin-actions-dropdown">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          e.currentTarget.closest("details")?.removeAttribute("open");
                          onEdit(p);
                        }}
                        className="admin-action-item"
                      >
                        <Pencil className="size-3.5" /> Modifier le produit
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          e.currentTarget.closest("details")?.removeAttribute("open");
                          handleToggleActive(p);
                        }}
                        className="admin-action-item"
                      >
                        {p.active ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        {p.active ? "Masquer le produit" : "Activer le produit"}
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          e.currentTarget.closest("details")?.removeAttribute("open");
                          handleToggleFeatured(p);
                        }}
                        className="admin-action-item"
                      >
                        {p.featured ? <StarOff className="size-3.5" /> : <Star className="size-3.5" />}
                        {p.featured ? "Retirer de la vedette" : "Mettre en vedette"}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          e.currentTarget.closest("details")?.removeAttribute("open");
                          handleDelete(p);
                        }}
                        disabled={isPending}
                        className="admin-action-item text-danger"
                      >
                        <Trash2 className="size-3.5" /> Supprimer le produit
                      </button>
                      </div>
                    </details>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pageCount > 1 && (
        <nav className="d-flex flex-wrap align-items-center justify-content-between gap-3" aria-label="Pagination des produits">
          <span className="small text-secondary">Page {currentPage} sur {pageCount} · {visible.length} résultats</span>
          <div className="btn-group" role="group" aria-label="Changer de page">
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={currentPage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Précédent</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={currentPage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>Suivant</button>
          </div>
        </nav>
      )}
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
