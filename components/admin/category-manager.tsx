"use client";

import { useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Pencil,
  Plus,
  Trash2,
  Loader2,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import { createCategory, deleteCategory, updateCategory } from "@/actions/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { categorySchema, type CategoryInput } from "@/lib/validation/category";
import type { StoreCategory } from "@/lib/db/categories";

interface CategoryManagerProps {
  initialCategories: StoreCategory[];
}

function slugify(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

const PRESET_IMAGES = [
  { label: "ODORA Flacon", url: "/images/odora-bottle-real.png" },
  { label: "Noir Flacon", url: "/images/velours-noir.svg" },
  { label: "Santal Flacon", url: "/images/santal-dore.svg" },
];

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<StoreCategory | null>(null);
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  // Cloudinary upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(categorySchema) as any,
    defaultValues: { name: "", slug: "", image: null, sortOrder: 0, active: true },
  });

  const currentImage = watch("image");

  function openCreate() {
    setEditing(null);
    setUploadError(null);
    setShowUrlInput(false);
    reset({ name: "", slug: "", image: null, sortOrder: categories.length, active: true });
    setPanelOpen(true);
  }

  function openEdit(cat: StoreCategory) {
    setEditing(cat);
    setUploadError(null);
    setShowUrlInput(Boolean(cat.image && !cat.image.includes("cloudinary.com")));
    reset({ name: cat.name, slug: cat.slug, image: cat.image ?? null, sortOrder: cat.sortOrder, active: cat.active });
    setPanelOpen(true);
  }

  function closePanel() {
    setPanelOpen(false);
    setEditing(null);
    setToast(null);
    setUploadError(null);
  }

  // Upload category image to Cloudinary via /api/upload
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "odora/categories");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.urls || data.urls.length === 0) {
        throw new Error(data.error || "Upload failed. Please check your connection.");
      }

      const uploadedUrl = data.urls[0];
      setValue("image", uploadedUrl, { shouldValidate: true, shouldDirty: true });
    } catch (err: unknown) {
      console.error("Cloudinary upload failed", err);
      const msg = err instanceof Error ? err.message : "Failed to upload image.";
      setUploadError(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const onSubmit = handleSubmit((values) => {
    const data: CategoryInput = {
      ...values,
      slug: values.slug || slugify(values.name),
      image: values.image ? values.image.trim() : null,
    };

    startTransition(async () => {
      const res = editing
        ? await updateCategory(editing.id, data)
        : await createCategory(data);

      setToast({ ok: res.ok, message: res.message });

      if (res.ok && res.category) {
        setCategories((prev) => {
          const idx = prev.findIndex((c) => c.id === res.category!.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = res.category!;
            return next;
          }
          return [...prev, res.category!];
        });
        if (!editing) reset({ name: "", slug: "", image: "", sortOrder: categories.length + 1, active: true });
        setTimeout(() => {
          setToast(null);
          if (!editing) closePanel();
        }, 1500);
      }
    });
  });

  function handleDelete(cat: StoreCategory) {
    if (!confirm(`Supprimer la catégorie "${cat.name}" ? Les parfums associés deviendront non catégorisés.`)) return;
    startTransition(async () => {
      const res = await deleteCategory(cat.id);
      if (res.ok) setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      else alert(res.message);
    });
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight sm:text-3xl">
            Catégories
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Gérez les catégories de parfums — importez des visuels Cloudinary et personnalisez les libellés.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#d71920] hover:bg-[#b5141a] text-white text-xs font-bold h-9 px-4 rounded-lg shadow-xs cursor-pointer">
          <Plus className="mr-1.5 size-3.5" /> Ajouter une catégorie
        </Button>
      </div>

      {/* Category grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`group relative overflow-hidden rounded-lg border border-black/10 bg-white shadow-xs transition-shadow hover:shadow-md ${
              !cat.active ? "opacity-50" : ""
            }`}
          >
            {/* Image */}
            <div className="relative aspect-square bg-[#f5f3ef] overflow-hidden">
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-radial from-white to-[#ede8df] text-black/25">
                  <span className="text-3xl font-extrabold uppercase">{cat.name.charAt(0)}</span>
                  <span className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-black/35">Sans image</span>
                </div>
              )}
              {!cat.active && (
                <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                  Masquée
                </span>
              )}
              {cat.image?.includes("cloudinary.com") && (
                <span className="absolute right-2 bottom-2 rounded bg-blue-600/85 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                  Cloudinary
                </span>
              )}
            </div>

            {/* Info */}
            <div className="px-3.5 py-3">
              <p className="truncate text-sm font-bold text-black">{cat.name}</p>
              <p className="text-[10px] text-black/40 font-mono mt-0.5">/{cat.slug}</p>
              {cat._count !== undefined && (
                <p className="mt-1 text-[10px] text-black/50 font-medium">{cat._count.products} parfums</p>
              )}
            </div>

            {/* Hover actions */}
            <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="rounded-full bg-white/95 p-2 shadow hover:bg-white text-black/80 hover:text-black cursor-pointer"
                title="Modifier la catégorie"
              >
                <Pencil className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                disabled={isPending}
                className="rounded-full bg-white/95 p-2 shadow hover:bg-red-50 text-black/80 hover:text-red-600 cursor-pointer"
                title="Supprimer la catégorie"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-black/15 p-12 text-center text-xs text-black/40">
            Aucune catégorie créée pour le moment. Cliquez sur « Ajouter une catégorie » ci-dessus.
          </div>
        )}
      </div>

      {/* Centered Responsive Modal (2012 Era Design) */}
      {panelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePanel();
          }}
        >
          <div className="relative my-auto flex w-full max-w-lg flex-col max-h-[92vh] rounded-lg border-2 border-slate-400 bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* 2012 Era Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-slate-300 bg-gradient-to-b from-[#fdfdfd] to-[#eceff1] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded bg-[#d71920] text-xs font-bold text-white shadow-2xs">
                  {editing ? "✎" : "+"}
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  {editing ? `Modifier : ${editing.name}` : "Ajouter une catégorie"}
                </h3>
              </div>
              <button
                type="button"
                onClick={closePanel}
                className="flex size-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-300 cursor-pointer shadow-2xs font-bold text-sm"
                title="Fermer"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-y-auto">
              <div className="space-y-5 px-5 py-5 overflow-y-auto">
                <Field label="Nom de la catégorie *" error={errors.name?.message}>
                  <Input
                    {...register("name")}
                    placeholder="Ex. Hommes, Femmes, Oriental & Arabe, Coffrets…"
                    className="h-9 text-xs border-slate-300 bg-white shadow-inner font-semibold"
                    onChange={(e) => {
                      register("name").onChange(e);
                      if (!editing) setValue("slug", slugify(e.target.value), { shouldValidate: false });
                    }}
                  />
                </Field>

                <Field label="Identifiant d'URL (Slug) *" error={errors.slug?.message}>
                  <Input {...register("slug")} placeholder="hommes" className="font-mono text-xs h-9 border-slate-300 bg-white shadow-inner" />
                </Field>

                {/* Cloudinary Image Upload */}
                <div className="space-y-2 rounded border border-slate-300 bg-[#fafafa] p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-slate-800">Image de couverture (Cloudinary)</Label>
                    {currentImage && (
                      <button
                        type="button"
                        onClick={() => setValue("image", null, { shouldValidate: true })}
                        className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Supprimer l'image
                      </button>
                    )}
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {/* Upload card / Preview */}
                  {currentImage ? (
                    <div className="relative overflow-hidden rounded border border-slate-300 bg-white p-2.5 shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded border border-slate-300 bg-[#f5f3ef]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={currentImage}
                            alt="Aperçu catégorie"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="size-3.5" />
                            {currentImage.includes("cloudinary.com") ? "Vérifié sur Cloudinary" : "Image sélectionnée"}
                          </div>
                          <p className="mt-0.5 truncate text-[10px] text-slate-500 font-mono">
                            {currentImage}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isUploading}
                              onClick={() => fileInputRef.current?.click()}
                              className="rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 shadow-2xs hover:bg-slate-200 cursor-pointer"
                            >
                              {isUploading ? "Téléversement…" : "Changer l'image"}
                            </button>
                            <a
                              href={currentImage}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center text-[10px] font-bold text-slate-600 hover:text-black hover:underline"
                            >
                              <ExternalLink className="mr-1 size-3" /> Voir
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => !isUploading && fileInputRef.current?.click()}
                      className={`group relative flex cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed p-4 text-center transition-colors ${
                        isUploading
                          ? "border-slate-300 bg-slate-100 pointer-events-none"
                          : "border-slate-300 bg-white hover:border-slate-400 hover:bg-[#fff9db]"
                      }`}
                    >
                      {isUploading ? (
                        <div className="py-2 text-center">
                          <Loader2 className="mx-auto size-6 animate-spin text-[#d71920]" />
                          <p className="mt-1.5 text-xs font-bold text-slate-800">Téléversement vers Cloudinary en cours…</p>
                        </div>
                      ) : (
                        <>
                          <div className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform group-hover:scale-105">
                            <UploadCloud className="size-4.5" />
                          </div>
                          <p className="mt-1.5 text-xs font-bold text-slate-800">
                            Téléverser une image sur Cloudinary
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Cliquez ou glissez-déposez un fichier JPG, PNG, WebP
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  {uploadError && (
                    <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {/* Preset flacons or manual URL */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <button
                        type="button"
                        onClick={() => setShowUrlInput(!showUrlInput)}
                        className="text-slate-600 hover:text-black hover:underline cursor-pointer font-medium"
                      >
                        {showUrlInput ? "Masquer l'URL directe" : "Saisir une URL directe"}
                      </button>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <span>Préréglages :</span>
                        {PRESET_IMAGES.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setValue("image", preset.url, { shouldValidate: true })}
                            className="font-bold text-slate-700 hover:text-black hover:underline cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {showUrlInput && (
                      <div className="mt-2">
                        <Input
                          {...register("image")}
                          placeholder="https://res.cloudinary.com/… ou /images/…"
                          className="font-mono text-xs h-8 border-slate-300 bg-white shadow-inner"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <Field label="Ordre d'affichage" error={errors.sortOrder?.message}>
                  <Input {...register("sortOrder", { valueAsNumber: true })} type="number" min="0" className="h-9 border-slate-300 bg-white shadow-inner font-mono font-bold" />
                </Field>

                <label className="flex cursor-pointer items-center gap-2 rounded border border-slate-300 bg-white p-2.5 shadow-2xs hover:bg-slate-50">
                  <input {...register("active")} type="checkbox" defaultChecked className="size-4 accent-[#d71920]" />
                  <span className="text-xs font-bold text-slate-800">Active (visible dans la boutique)</span>
                </label>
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
                    onClick={closePanel}
                    className="rounded border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-200 hover:border-slate-400 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isPending || isUploading}
                    className="inline-flex items-center gap-1.5 rounded border border-[#b5141a] bg-gradient-to-b from-[#e52d34] to-[#b5141a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:from-[#d71920] hover:to-[#9f0f15] cursor-pointer disabled:opacity-50"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" /> Enregistrement…
                      </>
                    ) : editing ? (
                      "Enregistrer les modifications"
                    ) : (
                      "Créer la catégorie"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-black">{label}</Label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
