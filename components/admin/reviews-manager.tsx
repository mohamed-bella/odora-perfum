"use client";

import { useRef, useState, useTransition } from "react";
import {
  Upload,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  X,
  ZoomIn,
} from "lucide-react";

import {
  createReviewAction,
  createReviewsBatchAction,
  deleteReviewAction,
  toggleReviewActiveAction,
} from "@/actions/reviews";
import type { ReviewScreenshot } from "@/lib/db/reviews";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ReviewsManagerProps {
  initialReviews: ReviewScreenshot[];
}

export function ReviewsManager({ initialReviews }: ReviewsManagerProps) {
  const [reviews, setReviews] = useState<ReviewScreenshot[]>(initialReviews);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);
  const [urlInput, setUrlInput] = useState("");

  // Full image preview modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle image files upload (supports multiple)
  async function handleFilesUpload(files: FileList | File[]) {
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (validFiles.length === 0) {
      setToast({ ok: false, message: "Please select image files (JPG, PNG, WebP, etc.)." });
      return;
    }

    setIsUploading(true);
    setToast(null);
    setUploadProgress(`Uploading 0 / ${validFiles.length} images…`);

    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        setUploadProgress(`Uploading ${i + 1} / ${validFiles.length}…`);

        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const text = await res.text();
        let data: { urls?: string[]; error?: string } = {};
        try {
          data = JSON.parse(text);
        } catch {
          data = { error: text || "Server returned an unexpected response." };
        }

        if (res.ok && data.urls && data.urls.length > 0) {
          uploadedUrls.push(data.urls[0]);
        }
      }

      if (uploadedUrls.length === 0) {
        setToast({ ok: false, message: "Failed to upload any images." });
        return;
      }

      // Save to reviews database
      startTransition(async () => {
        const result = await createReviewsBatchAction(uploadedUrls);
        if (result.ok && result.reviews) {
          setReviews((prev) => [...result.reviews!, ...prev]);
          setToast({
            ok: true,
            message: `${uploadedUrls.length} screenshot(s) uploaded successfully!`,
          });
        } else {
          setToast({ ok: false, message: result.message || "Failed to save reviews." });
        }
      });
    } catch (err) {
      console.error("Upload error", err);
      setToast({ ok: false, message: "Error uploading image files." });
    } finally {
      setIsUploading(false);
      setUploadProgress("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  // Handle direct URL paste
  function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!urlInput.trim()) return;

    startTransition(async () => {
      try {
        const res = await createReviewAction({ image: urlInput.trim() });
        if (res.ok && res.review) {
          setReviews((prev) => [res.review!, ...prev]);
          setUrlInput("");
          setToast({ ok: true, message: "Screenshot image added!" });
        } else {
          setToast({ ok: false, message: res.message });
        }
      } catch (err) {
        console.error("Failed to add review URL", err);
        setToast({ ok: false, message: "Failed to save image." });
      }
    });
  }

  function handleToggleActive(id: string) {
    startTransition(async () => {
      try {
        const res = await toggleReviewActiveAction(id);
        if (res.ok) {
          setReviews((prev) =>
            prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
          );
        }
      } catch (err) {
        console.error("Failed to toggle review", err);
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this review screenshot?")) return;
    startTransition(async () => {
      try {
        const res = await deleteReviewAction(id);
        if (res.ok) {
          setReviews((prev) => prev.filter((r) => r.id !== id));
          setToast({ ok: true, message: "Screenshot deleted." });
        }
      } catch (err) {
        console.error("Failed to delete review", err);
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      {toast && (
        <div
          className={`flex items-center justify-between rounded-lg p-3.5 text-xs font-medium ${
            toast.ok
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.ok ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-black/40 hover:text-black cursor-pointer font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Hidden Multi-file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleFilesUpload(e.target.files);
        }}
      />

      {/* Upload Zone */}
      <div className="rounded-xl border border-black/10 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-black">
              Review Screenshots
            </h2>
            <p className="mt-1 text-xs text-black/55">
              Upload customer WhatsApp feedback and unboxing images. They will appear in a clean grid on all product detail pages.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isPending}
            className="bg-[#d71920] hover:bg-[#b5141a] text-white text-xs h-9 gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>{uploadProgress || "Uploading…"}</span>
              </>
            ) : (
              <>
                <Upload className="size-4" />
                <span>Upload Screenshots</span>
              </>
            )}
          </Button>
        </div>

        {/* Drag & Drop Card */}
        <div
          onClick={() => {
            if (!isUploading) fileInputRef.current?.click();
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files) handleFilesUpload(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-black/15 bg-[#faf8f5] p-8 text-center cursor-pointer transition-all hover:border-[#d71920] hover:bg-red-50/20"
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="size-10 animate-spin text-[#d71920]" />
              <p className="text-xs font-bold text-black">{uploadProgress || "Uploading screenshots…"}</p>
              <p className="text-[11px] text-black/50">Saving images to storage…</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="rounded-full bg-white p-3 shadow-xs border border-black/10">
                <Upload className="size-6 text-[#d71920]" />
              </div>
              <p className="text-xs font-bold text-black">
                Click or drag & drop screenshots here
              </p>
              <p className="text-[11px] text-black/50">
                Select one or multiple images (PNG, JPG, WebP)
              </p>
            </div>
          )}
        </div>

        {/* Or paste direct URL */}
        <form onSubmit={handleUrlSubmit} className="flex gap-2 pt-1">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste an image URL here directly…"
            className="h-9 flex-1 rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
          />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={!urlInput.trim() || isPending}
            className="text-xs h-9 gap-1.5"
          >
            <ImagePlus className="size-3.5" />
            Add URL
          </Button>
        </form>
      </div>

      {/* Grid of Current Screenshots */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-black/50">
            Uploaded Screenshots ({reviews.length})
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-black/15 bg-white p-12 text-center">
            <Upload className="mx-auto size-8 text-black/30" />
            <p className="mt-2 text-xs font-semibold text-black/70">No review screenshots uploaded yet.</p>
            <p className="mt-1 text-[11px] text-black/40">
              Upload customer screenshots above to display them on your store.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-white p-2 shadow-xs transition-all ${
                  rev.active
                    ? "border-black/10 hover:border-black/30"
                    : "border-red-200 bg-red-50/20 opacity-60"
                }`}
              >
                {/* Image */}
                <div
                  onClick={() => setPreviewImage(rev.image)}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#faf8f5] cursor-zoom-in"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={rev.image}
                    alt="Review screenshot"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      const el = e.currentTarget;
                      el.onerror = null;
                      el.src = "/images/odora-bottle-real.png";
                    }}
                  />

                  {/* Active/Hidden Badge */}
                  <span className="absolute top-2 left-2">
                    {rev.active ? (
                      <Badge className="bg-emerald-100 text-emerald-800 text-[8px] py-0 px-1.5">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[8px] py-0 px-1.5">
                        Hidden
                      </Badge>
                    )}
                  </span>

                  {/* Hover Zoom hint */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 backdrop-blur-[1px] transition-opacity group-hover:opacity-100">
                    <span className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-black shadow-sm">
                      <ZoomIn className="size-3" /> Zoom
                    </span>
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="mt-2 pt-2 border-t border-black/8 flex items-center justify-between px-1">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(rev.id)}
                    disabled={isPending}
                    title={rev.active ? "Hide from store" : "Show on store"}
                    className="p-1 text-black/50 hover:text-black transition-colors cursor-pointer"
                  >
                    {rev.active ? (
                      <Eye className="size-4 text-emerald-700" />
                    ) : (
                      <EyeOff className="size-4 text-amber-700" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id)}
                    disabled={isPending}
                    title="Delete screenshot"
                    className="p-1 text-black/50 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-2xl overflow-hidden rounded-xl bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/75 p-2 text-white hover:bg-black transition-colors"
            >
              <X className="size-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage}
              alt="Review Screenshot Preview"
              className="max-h-[85vh] w-auto rounded-lg object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
}
