"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ChevronDown, ArrowLeft } from "lucide-react";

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

interface ProductFormProps {
  product: StoreProduct | null; // null = creating new
  categories: StoreCategory[];
}

const SIZES = ["25 ml", "50 ml", "75 ml", "100 ml", "125 ml", "150 ml", "200 ml", "30 ml", "60 ml"];

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter();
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
      categoryIds: [],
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
        categoryIds: product.categoryIds?.length
          ? product.categoryIds
          : product.categoryId
            ? [product.categoryId]
            : [],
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
        categoryIds: [],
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
          if (isEdit) {
            router.refresh();
          } else {
            router.replace(`/admin/products/${result.product.id}/edit`);
          }
        }
      } catch (err: unknown) {
        console.error("Failed to save product", err);
        const msg = err instanceof Error ? err.message : "Failed to save product.";
        setToast({ ok: false, message: msg });
      }
    });
  });

  return (
    <div className="admin-panel overflow-hidden">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom bg-light px-4 px-lg-5 py-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded bg-[#8b1e24] text-xs font-bold text-white shadow-2xs">
              {isEdit ? "✎" : "+"}
            </span>
            <h2 className="mb-0 text-sm font-bold uppercase tracking-wider text-slate-900">
              {isEdit ? `Modifier : ${product!.name}` : "Ajouter un nouveau produit"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
          >
            <ArrowLeft className="size-4" /> Retour aux produits
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="space-y-5 p-4 p-lg-5">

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

            {/* — Section: Categories — */}
            <Section title="Catégories">
              <p className="mb-3 text-[11px] leading-5 text-slate-500">
                Sélectionnez toutes les collections dans lesquelles ce parfum doit apparaître. La première sélection devient la catégorie principale.
              </p>
              <Controller
                name="categoryIds"
                control={control}
                render={({ field }) => (
                  <fieldset className="grid gap-2 sm:grid-cols-2">
                    <legend className="sr-only">Catégories du produit</legend>
                    {categories.map((category) => {
                      const selectedIds = field.value ?? [];
                      const isSelected = selectedIds.includes(category.id);

                      return (
                        <label
                          key={category.id}
                          className={`flex min-h-10 cursor-pointer items-center gap-2 rounded border px-3 py-2 text-xs font-semibold transition-colors ${
                            isSelected
                              ? "border-[#8b1e24] bg-[#fff0f1] text-[#74161c]"
                              : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              field.onChange(
                                isSelected
                                  ? selectedIds.filter((id) => id !== category.id)
                                  : [...selectedIds, category.id]
                              );
                            }}
                            className="size-4 accent-[#8b1e24]"
                          />
                          <span className="min-w-0 flex-1 truncate">{category.name}</span>
                          {isSelected && selectedIds[0] === category.id ? (
                            <span className="rounded bg-[#8b1e24] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                              Principale
                            </span>
                          ) : null}
                        </label>
                      );
                    })}
                  </fieldset>
                )}
              />
              {errors.categoryIds && <p className="mt-2 text-xs font-bold text-red-600">{errors.categoryIds.message}</p>}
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

          <div className="admin-product-form-actions flex flex-wrap items-center justify-between gap-4 border-top bg-light px-4 px-lg-5 py-3">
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
                onClick={() => router.push("/admin/products")}
                className="btn btn-outline-secondary btn-sm"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2 px-4"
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
