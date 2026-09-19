"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ChevronDown } from "lucide-react";

import dynamic from "next/dynamic";

import { createProduct, updateProduct } from "@/actions/products";
const RichTextEditor = dynamic(
  () => import("@/components/ui/rich-text-editor").then((mod) => mod.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="h-44 w-full animate-pulse rounded border border-black/10 bg-[#faf9f6]" />
    ),
  }
);
import { ImageGallery } from "@/components/ui/image-gallery";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { productSchema, type ProductInput } from "@/lib/validation/product";
import type { StoreProduct } from "@/lib/db/products";
import type { StoreCategory } from "@/lib/db/categories";

interface ProductFormPanelProps {
  product: StoreProduct | null; // null = creating new
  categories: StoreCategory[];
  onClose: () => void;
  onSaved: (product: StoreProduct) => void;
}

const SIZES = ["25 ml", "50 ml", "75 ml", "100 ml", "125 ml", "150 ml", "200 ml", "30 ml", "60 ml"];

export function ProductFormPanel({ product, categories, onClose, onSaved }: ProductFormPanelProps) {
  const isEdit = !!product;
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      compareAtPrice: undefined,
      stock: 0,
      categoryId: null,
      size: "100 ml",
      images: [],
      topNotes: [],
      heartNotes: [],
      baseNotes: [],
      featured: false,
      active: true,
    },
  });

  // Populate form when editing
  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        slug: product.slug,
        subtitle: product.subtitle ?? "",
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? undefined,
        stock: product.stock,
        categoryId: product.categoryId ?? null,
        size: product.size,
        images: product.images,
        topNotes: product.topNotes,
        heartNotes: product.heartNotes,
        baseNotes: product.baseNotes,
        featured: product.featured,
        active: product.active,
      });
    } else {
      reset({
        name: "",
        slug: "",
        subtitle: "",
        description: "",
        price: 0,
        compareAtPrice: undefined,
        stock: 0,
        categoryId: null,
        size: "100 ml",
        images: [],
        topNotes: [],
        heartNotes: [],
        baseNotes: [],
        featured: false,
        active: true,
      });
    }
  }, [product, reset]);

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      try {
        const input = values as unknown as ProductInput;
        const result = isEdit
          ? await updateProduct(product!.id, input)
          : await createProduct(input);
        setToast({ ok: result.ok, message: result.message });
        if (result.ok && result.product) {
          onSaved(result.product as StoreProduct);
          if (!isEdit) reset();
          setTimeout(() => {
            setToast(null);
            if (!isEdit) onClose();
          }, 1500);
        }
      } catch (err: unknown) {
        console.error("Failed to save product", err);
        const msg = err instanceof Error ? err.message : "Failed to save product.";
        setToast({ ok: false, message: msg });
      }
    });
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="relative my-auto flex w-full max-w-3xl flex-col max-h-[92vh] rounded-lg border-2 border-slate-400 bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-300 bg-gradient-to-b from-[#fdfdfd] to-[#eceff1] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded bg-[#d71920] text-xs font-bold text-white shadow-2xs">
              {isEdit ? "✎" : "+"}
            </span>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              {isEdit ? `Modifier : ${product!.name}` : "Ajouter un nouveau produit"}
            </h2>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            className="flex size-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-300 cursor-pointer shadow-2xs font-bold text-sm"
            title="Fermer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-5 px-5 py-5 overflow-y-auto">

            {/* — Section: Identity — */}
            <Section title="Identité">
              <Field label="Nom du produit *" error={errors.name?.message}>
                <Input
                  {...register("name")}
                  placeholder="Ex. Velours Noir"
                  className="border-slate-300 bg-white shadow-inner font-medium"
                />
              </Field>
            </Section>

            {/* — Section: Category — */}
            <Section title="Catégorie">
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <div className="relative">
                    <select
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value || null)}
                      className="h-10 w-full appearance-none rounded border border-slate-300 bg-white pl-3 pr-8 text-xs font-semibold outline-none focus:border-blue-500 shadow-xs"
                    >
                      <option value="">Aucune catégorie (Non assignée)</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-3 size-4 text-black/40" />
                  </div>
                )}
              />
            </Section>

            {/* — Section: Description — */}
            <Section title="Description">
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <RichTextEditor
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Rédigez une description détaillée du parfum…"
                    minHeight="180px"
                  />
                )}
              />
              {errors.description && <p className="mt-1.5 text-xs font-bold text-red-600">{errors.description.message}</p>}
            </Section>

            {/* — Section: Gallery — */}
            <Section title="Galerie de visuels">
              <p className="mb-3 text-[11px] text-slate-500">La première image est la couverture. Glissez pour réordonner.</p>
              <Controller
                name="images"
                control={control}
                render={({ field }) => (
                  <ImageGallery images={field.value ?? []} onChange={field.onChange} />
                )}
              />
            </Section>

            {/* — Section: Pricing & Inventory — */}
            <Section title="Tarifs & Inventaire">
              <div className="grid gap-3.5 sm:grid-cols-3">
                <Field label="Prix (MAD) *" error={errors.price?.message}>
                  <Input {...register("price", { valueAsNumber: true })} type="number" min="1" step="0.01" className="border-slate-300 bg-white shadow-inner font-mono font-bold" />
                </Field>
                <Field label="Prix d'origine (barré)" error={errors.compareAtPrice?.message}>
                  <Input
                    {...register("compareAtPrice", {
                      setValueAs: (v) => (v === "" || v === null ? null : Number(v)),
                    })}
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Optionnel"
                    className="border-slate-300 bg-white shadow-inner font-mono"
                  />
                </Field>
                <Field label="Stock *" error={errors.stock?.message}>
                  <Input {...register("stock", { valueAsNumber: true })} type="number" min="0" className="border-slate-300 bg-white shadow-inner font-mono font-bold" />
                </Field>
              </div>
              <div className="mt-3.5">
                <Field label="Contenance / Format" error={errors.size?.message}>
                  <Controller
                    name="size"
                    control={control}
                    render={({ field }) => (
                      <div className="relative">
                        <select
                          value={field.value}
                          onChange={field.onChange}
                          className="h-9 w-full appearance-none rounded border border-slate-300 bg-white pl-3 pr-8 text-xs font-semibold outline-none focus:border-blue-500 shadow-xs"
                        >
                          {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-2.5 size-4 text-black/40" />
                      </div>
                    )}
                  />
                </Field>
              </div>
            </Section>

            {/* — Section: Flags — */}
            <Section title="Visibilité & Promotion">
              <div className="flex flex-wrap gap-6 pt-1">
                <Controller
                  name="featured"
                  control={control}
                  render={({ field }) => (
                    <label className="flex cursor-pointer items-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 shadow-2xs hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="size-4 accent-[#d71920]"
                      />
                      <span className="text-xs font-bold text-slate-800">Produit en vedette</span>
                    </label>
                  )}
                />
                <Controller
                  name="active"
                  control={control}
                  render={({ field }) => (
                    <label className="flex cursor-pointer items-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 shadow-2xs hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="size-4 accent-[#d71920]"
                      />
                      <span className="text-xs font-bold text-slate-800">Actif (visible dans la boutique)</span>
                    </label>
                  )}
                />
              </div>
            </Section>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between gap-4 border-t-2 border-slate-200 bg-[#f8f9fa] px-5 py-3.5 shadow-inner">
            {toast ? (
              <p className={`text-xs font-bold ${toast.ok ? "text-emerald-700" : "text-red-600"}`}>
                {toast.message}
              </p>
            ) : (
              <span />
            )}
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onClose();
                }}
                className="rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-200 hover:border-slate-400 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded border border-[#b5141a] bg-gradient-to-b from-[#e52d34] to-[#b5141a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:from-[#d71920] hover:to-[#9f0f15] cursor-pointer disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" /> Enregistrement…
                  </>
                ) : isEdit ? (
                  "Enregistrer les modifications"
                ) : (
                  "Créer le produit"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded border border-slate-300 bg-[#fafafa] p-4 shadow-2xs">
      <h3 className="mb-3.5 border-b border-slate-200 pb-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-slate-700">{label}</Label>
      {children}
      {error && <p className="text-xs font-bold text-red-600">{error}</p>}
    </div>
  );
}
