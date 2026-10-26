"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import {
  Check,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { createProduct, updateProduct } from "@/actions/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { StoreProduct } from "@/lib/db/products";

const PRESET_IMAGES = [
  { label: "Signature Bottle (PNG)", url: "/images/odora-bottle-real.png" },
  { label: "Hero Silhouette", url: "/images/hero-bottle.svg" },
  { label: "Velours Noir Flacon", url: "/images/velours-noir.svg" },
  { label: "Santal Doré Flacon", url: "/images/santal-dore.svg" },
  { label: "Néroli Serein Flacon", url: "/images/neroli-serein.svg" },
  { label: "Ambre Silencieux Flacon", url: "/images/ambre-silencieux.svg" },
];

const COMMON_CATEGORIES = [
  "Extrait de Parfum",
  "Eau de Parfum",
  "Eau de Toilette",
  "Attar & Pure Oil",
  "Discovery Set",
];

const COMMON_SIZES = ["100 ml", "75 ml", "50 ml", "30 ml", "5 x 10 ml"];

type EditProductDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  product?: StoreProduct | null; // If null, mode is "create"
  onSaved?: (savedProduct: StoreProduct) => void;
};

export function EditProductDialog({
  isOpen,
  onClose,
  product,
  onSaved,
}: EditProductDialogProps) {
  const isEditing = Boolean(product);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Eau de Parfum");
  const [size, setSize] = useState("100 ml");
  const [price, setPrice] = useState<number>(990);
  const [compareAtPrice, setCompareAtPrice] = useState<string>("");
  const [stock, setStock] = useState<number>(10);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/images/odora-bottle-real.png");
  const [images, setImages] = useState<string[]>([]);
  const [newGalleryImage, setNewGalleryImage] = useState("");
  const [topNotes, setTopNotes] = useState<string>("");
  const [heartNotes, setHeartNotes] = useState<string>("");
  const [baseNotes, setBaseNotes] = useState<string>("");
  const [featured, setFeatured] = useState<boolean>(false);
  const [active, setActive] = useState<boolean>(true);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  // Initialize or reset form when product changes
  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setSlug(product.slug || "");
      setSubtitle(product.subtitle || "");
      setCategory(product.categoryName || product.categoryId || "Eau de Parfum");
      setSize(product.size || "100 ml");
      setPrice(product.price || 0);
      setCompareAtPrice(product.compareAtPrice ? String(product.compareAtPrice) : "");
      setStock(product.stock ?? 0);
      setDescription(product.description || "");
      setImage(product.image || "/images/odora-bottle-real.png");
      setImages(product.images && product.images.length > 0 ? product.images : [product.image]);
      setTopNotes((product.topNotes || []).join(", "));
      setHeartNotes((product.heartNotes || []).join(", "));
      setBaseNotes((product.baseNotes || []).join(", "));
      setFeatured(Boolean(product.featured));
      setActive(product.active !== false);
    } else {
      setName("");
      setSlug("");
      setSubtitle("");
      setCategory("Eau de Parfum");
      setSize("100 ml");
      setPrice(990);
      setCompareAtPrice("");
      setStock(15);
      setDescription("");
      setImage("/images/odora-bottle-real.png");
      setImages(["/images/odora-bottle-real.png"]);
      setTopNotes("");
      setHeartNotes("");
      setBaseNotes("");
      setFeatured(false);
      setActive(true);
    }
    setFeedback(null);
  }, [product, isOpen]);

  if (!isOpen) return null;

  function handleAutoSlug() {
    if (!name) return;
    const generated = name
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generated);
  }

  function handleAddGalleryImage() {
    if (!newGalleryImage.trim()) {
      galleryFileInputRef.current?.click();
      return;
    }
    const trimmed = newGalleryImage.trim();
    if (!images.includes(trimmed)) {
      setImages([...images, trimmed]);
    }
    setNewGalleryImage("");
  }

  async function handleGalleryFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setIsUploadingGallery(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("file", files[i]);
      }
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const text = await response.text();
      let data: { urls?: string[]; error?: string } = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: text || "Server returned an unexpected response." };
      }
      if (response.ok && data.urls && data.urls.length > 0) {
        const toAdd = data.urls.filter((u) => !images.includes(u));
        setImages([...images, ...toAdd]);
      } else {
        setFeedback({ type: "error", text: data.error || "Failed to upload image." });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setFeedback({ type: "error", text: msg });
    } finally {
      setIsUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = "";
    }
  }

  function handleRemoveGalleryImage(index: number) {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    if (image === images[index] && updated.length > 0) {
      setImage(updated[0]);
    }
  }

  function parseNoteArray(str: string): string[] {
    return str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const compareNum = compareAtPrice.trim() ? Number(compareAtPrice) : null;
    const allImages = Array.from(new Set([image, ...images].filter(Boolean)));
    const categoryIds = product?.categoryIds?.length
      ? product.categoryIds
      : product?.categoryId
        ? [product.categoryId]
        : [];

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      subtitle: subtitle.trim() || undefined,
      category: category.trim(),
      categoryId: categoryIds[0] ?? null,
      categoryIds,
      size: size.trim(),
      price: Number(price),
      compareAtPrice: compareNum && compareNum > 0 ? compareNum : null,
      stock: Number(stock),
      description: description.trim(),
      image: image.trim(),
      images: allImages,
      topNotes: parseNoteArray(topNotes),
      heartNotes: parseNoteArray(heartNotes),
      baseNotes: parseNoteArray(baseNotes),
      featured,
      active,
    };

    startTransition(async () => {
      const result = isEditing && product
        ? await updateProduct(product.id, payload)
        : await createProduct(payload);

      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        if (result.product && onSaved) {
          onSaved(result.product);
        }
        setTimeout(() => {
          onClose();
        }, 800);
      } else {
        setFeedback({ type: "error", text: result.message });
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-xs sm:p-6">
      <div className="relative my-auto flex max-h-[92vh] w-full max-w-4xl flex-col border border-black/15 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-black/10 bg-[#171611] px-6 py-4 text-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d71920]">
              {isEditing ? "Editing Fragrance" : "New Fragrance"}
            </p>
            <h2 className="display-title mt-0.5 text-2xl font-bold">
              {name || (isEditing ? product?.name : "Untitled Fragrance")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
            aria-label="Close dialog"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column: Image Studio & Preview (5 cols) */}
            <div className="space-y-5 lg:col-span-5">
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-black/70">
                  Primary Bottle Image
                </Label>
                <div className="relative mt-2 aspect-[4/5] w-full overflow-hidden rounded border border-black/10 bg-[#f7f5f0] p-4 shadow-inner">
                  {image ? (
                    <Image
                      src={image}
                      alt={name || "Perfume preview"}
                      fill
                      sizes="(max-width: 768px) 100vw, 350px"
                      className="object-contain p-4 drop-shadow-[0_20px_18px_rgba(0,0,0,0.25)] transition-all"
                    />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center text-black/30">
                      <ImageIcon className="size-12" />
                      <p className="mt-2 text-xs">No image specified</p>
                    </div>
                  )}
                  {featured && (
                    <Badge className="absolute left-3 top-3 bg-[#d71920] text-white">
                      Featured
                    </Badge>
                  )}
                  {!active && (
                    <Badge variant="destructive" className="absolute right-3 top-3">
                      Hidden
                    </Badge>
                  )}
                </div>
              </div>

              {/* Primary Image Input */}
              <div className="space-y-1.5">
                <Label className="text-xs">Image URL or Local Path</Label>
                <Input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://res.cloudinary.com/... or /images/..."
                  required
                />
                <p className="text-[11px] text-black/45">
                  Accepts Cloudinary URLs, web links, or `/images/odora-bottle-real.png`.
                </p>
              </div>

              {/* Preset Image Shortcuts */}
              <div className="space-y-2">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-black/60">
                  Quick Preset Flacons
                </Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImage(preset.url)}
                      className={`truncate rounded border px-2 py-1.5 text-left text-[11px] transition-colors ${
                        image === preset.url
                          ? "border-[#d71920] bg-red-50 text-[#d71920] font-semibold"
                          : "border-black/10 bg-white hover:bg-black/5 text-black/70"
                      }`}
                      title={preset.label}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Additional Gallery Images */}
              <div className="space-y-2 border-t border-black/10 pt-4">
                <input
                  ref={galleryFileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleGalleryFileUpload(e.target.files)}
                />
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Gallery Images ({images.length})</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingGallery}
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="h-7 text-xs gap-1"
                  >
                    {isUploadingGallery ? (
                      <>
                        <Loader2 className="size-3 animate-spin" />
                        Uploading…
                      </>
                    ) : (
                      <>
                        <Upload className="size-3" />
                        Upload
                      </>
                    )}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newGalleryImage}
                    onChange={(e) => setNewGalleryImage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGalleryImage();
                      }
                    }}
                    placeholder="Paste image URL or click Add to browse files..."
                    className="text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddGalleryImage}
                    className="shrink-0"
                  >
                    <Plus className="size-4" /> Add
                  </Button>
                </div>
                {images.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {images.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded border border-black/10 bg-[#fafafa] p-1.5 text-xs"
                      >
                        <span className="truncate text-black/65">{imgUrl}</span>
                        <div className="flex items-center gap-1">
                          {image !== imgUrl && (
                            <button
                              type="button"
                              onClick={() => setImage(imgUrl)}
                              className="text-[10px] text-black/50 hover:text-black"
                              title="Set as main image"
                            >
                              Main
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            className="text-red-500 hover:text-red-700"
                            title="Remove"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Details & Olfactory Pyramid (7 cols) */}
            <div className="space-y-5 lg:col-span-7">
              {/* Title & Slug */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-black/70">
                    Perfume Title / Name *
                  </Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Velours Noir"
                    className="text-base font-medium"
                    required
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">URL Slug *</Label>
                    <button
                      type="button"
                      onClick={handleAutoSlug}
                      className="text-[11px] font-semibold text-[#d71920] hover:underline"
                    >
                      Generate from name
                    </button>
                  </div>
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g. velours-noir"
                    required
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs">Subtitle / Accords</Label>
                  <Input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Amber · Woods · Midnight"
                  />
                </div>
              </div>

              {/* Category, Size, Stock */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Category *</Label>
                  <Input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    list="categories-list"
                    placeholder="Eau de Parfum"
                    required
                  />
                  <datalist id="categories-list">
                    {COMMON_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Size *</Label>
                  <Input
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    list="sizes-list"
                    placeholder="100 ml"
                    required
                  />
                  <datalist id="sizes-list">
                    {COMMON_SIZES.map((sz) => (
                      <option key={sz} value={sz} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Stock Units *</Label>
                  <Input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              {/* Pricing (MAD) */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Selling Price (MAD) *</Label>
                  <Input
                    type="number"
                    min="1"
                    step="1"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-black/60">Compare-at Price (MAD)</Label>
                  <Input
                    type="number"
                    min="1"
                    step="1"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    placeholder="Leave empty if no discount"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Fragrance Story / Description *</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Describe the notes, mood, occasion, and olfactory journey..."
                  required
                />
              </div>

              {/* Olfactory Pyramid (Notes) */}
              <div className="space-y-3 rounded border border-black/10 bg-[#faf8f4] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-black/75">
                  Olfactory Pyramid (Fragrance Notes)
                </p>
                <p className="text-[11px] text-black/50">
                  Separate multiple ingredients with commas (e.g., Saffron, Pink Pepper).
                </p>
                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-black/70">Top Notes (Opening)</Label>
                    <Input
                      value={topNotes}
                      onChange={(e) => setTopNotes(e.target.value)}
                      placeholder="e.g. Bergamot, Cardamom, Mandarin"
                      className="bg-white text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-black/70">Heart Notes (Core)</Label>
                    <Input
                      value={heartNotes}
                      onChange={(e) => setHeartNotes(e.target.value)}
                      placeholder="e.g. Black Rose, Iris, Violet Leaf"
                      className="bg-white text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-black/70">Base Notes (Dry-down)</Label>
                    <Input
                      value={baseNotes}
                      onChange={(e) => setBaseNotes(e.target.value)}
                      placeholder="e.g. Oud, Sandalwood, White Musk, Vanilla"
                      className="bg-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="size-4 accent-[#d71920]"
                  />
                  <span>Feature on home page carousel</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="size-4 accent-black"
                  />
                  <span>Active & visible in customer store</span>
                </label>
              </div>
            </div>
          </div>

          {/* Feedback Message */}
          {feedback && (
            <div
              className={`mt-5 rounded p-3 text-xs font-medium ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-black/10 pt-5">
            <div>
              {isEditing && slug && (
                <a
                  href={`/store/${slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-black/50 hover:text-black"
                >
                  <ExternalLink className="size-3.5" /> View on storefront
                </a>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-[#d71920] hover:bg-[#b5141a] text-white"
              >
                {isPending ? (
                  "Saving fragrance…"
                ) : (
                  <>
                    <Check className="mr-1.5 size-4" />
                    {isEditing ? "Update Fragrance" : "Create Fragrance"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
