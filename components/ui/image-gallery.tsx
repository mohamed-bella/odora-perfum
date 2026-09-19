"use client";

import { useRef, useState } from "react";
import {
  GripVertical,
  ImagePlus,
  Loader2,
  Star,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";

interface ImageGalleryProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export function ImageGallery({ images = [], onChange }: ImageGalleryProps) {
  const [urlInput, setUrlInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragIndex = useRef<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);

  // ── URL Adding ─────────────────────────────────────────────────────────────
  function addByUrl() {
    const url = urlInput.trim();
    if (!url) {
      // If the user clicks Add with an empty URL, open the file picker!
      fileInputRef.current?.click();
      return;
    }
    setErrorMessage(null);
    if (!images.includes(url)) {
      onChange([...images, url]);
    }
    setUrlInput("");
  }

  // ── File Upload via Cloudinary ─────────────────────────────────────────────
  async function handleFiles(files: FileList | File[]) {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      let count = 0;
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith("image/")) {
          formData.append("file", file);
          count++;
        }
      }

      if (count === 0) {
        setErrorMessage("Please select valid image files (JPG, PNG, WebP, etc.).");
        setIsUploading(false);
        return;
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
        data = { error: text || "Server returned an invalid response." };
      }

      if (response.ok && data.urls && data.urls.length > 0) {
        // Filter out any duplicates
        const newUrls = data.urls.filter((u) => !images.includes(u));
        onChange([...images, ...newUrls]);
      } else {
        setErrorMessage(data.error || "Failed to upload image.");
      }
    } catch (err: unknown) {
      console.error("Upload failed", err);
      const msg = err instanceof Error ? err.message : "Error uploading to Cloudinary.";
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  // ── Removal & Reordering ───────────────────────────────────────────────────
  function remove(idx: number) {
    onChange(images.filter((_, i) => i !== idx));
  }

  function makeCover(idx: number) {
    if (idx === 0 || idx >= images.length) return;
    const next = [...images];
    const [target] = next.splice(idx, 1);
    next.unshift(target);
    onChange(next);
  }

  function onDragStart(idx: number) {
    dragIndex.current = idx;
  }

  function onReorderDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault();
    dragOverIndex.current = idx;
  }

  function onDropReorder() {
    const from = dragIndex.current;
    const to = dragOverIndex.current;
    if (from === null || to === null || from === to) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
    dragIndex.current = null;
    dragOverIndex.current = null;
  }

  // ── Drop zone for new files ────────────────────────────────────────────────
  function handleContainerDragOver(e: React.DragEvent) {
    if (e.dataTransfer.types.includes("Files")) {
      e.preventDefault();
      setIsDraggingOver(true);
    }
  }

  function handleContainerDragLeave(e: React.DragEvent) {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDraggingOver(false);
  }

  function handleContainerDrop(e: React.DragEvent) {
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      e.preventDefault();
      setIsDraggingOver(false);
      handleFiles(e.dataTransfer.files);
    }
  }

  return (
    <div
      className={`space-y-4 rounded-lg transition-colors ${
        isDraggingOver ? "bg-red-50/50 ring-2 ring-[#d71920]" : ""
      }`}
      onDragOver={handleContainerDragOver}
      onDragLeave={handleContainerDragLeave}
      onDrop={handleContainerDrop}
    >
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
        }}
      />

      {/* Error banner */}
      {errorMessage && (
        <div className="flex items-center justify-between rounded border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-500 hover:text-red-800"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Gallery Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              draggable
              onDragStart={() => onDragStart(idx)}
              onDragOver={(e) => onReorderDragOver(e, idx)}
              onDrop={onDropReorder}
              className={`group relative aspect-square cursor-grab overflow-hidden rounded-md border bg-[#f5f2ec] shadow-xs transition-all active:cursor-grabbing ${
                idx === 0 ? "border-[#d71920] ring-1 ring-[#d71920]/40" : "border-black/10 hover:border-black/30"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Product thumbnail ${idx + 1}`}
                className="h-full w-full object-contain p-2"
                onError={(e) => {
                  const el = e.currentTarget;
                  el.onerror = null;
                  el.src = "/images/odora-bottle-real.png";
                }}
              />

              {/* Cover badge */}
              {idx === 0 ? (
                <span className="absolute left-1.5 top-1.5 flex items-center gap-0.5 rounded bg-[#d71920] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-xs">
                  <Star className="size-2.5 fill-current" /> Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    makeCover(idx);
                  }}
                  title="Make cover image"
                  className="absolute left-1.5 top-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-white opacity-0 transition-opacity hover:bg-black group-hover:opacity-100 cursor-pointer"
                >
                  Set Cover
                </button>
              )}

              {/* Remove button */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  remove(idx);
                }}
                className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white opacity-0 transition-opacity hover:bg-red-600 group-hover:opacity-100 cursor-pointer"
                title="Remove image"
              >
                <X className="size-3" />
              </button>

              {/* Drag handle icon */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 opacity-0 transition-opacity group-hover:opacity-75">
                <GripVertical className="size-4 text-black/50" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload & Add Controls */}
      <div className="space-y-3">
        {/* Main upload action bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Cloudinary File Upload Button */}
          <button
            type="button"
            disabled={isUploading}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="flex h-9 items-center gap-2 rounded bg-black px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#d71920] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Uploading to Cloudinary…
              </>
            ) : (
              <>
                <Upload className="size-3.5" />
                Upload Images
              </>
            )}
          </button>

          {/* URL text input */}
          <div className="relative flex flex-1 items-center min-w-[200px]">
            <input
              type="text"
              value={urlInput}
              disabled={isUploading}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  addByUrl();
                }
              }}
              placeholder="Or paste image URL (Cloudinary, web, or /images/…)"
              className="h-9 w-full rounded border border-black/15 bg-white pl-3 pr-16 text-xs outline-none placeholder:text-black/35 focus:border-black"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addByUrl();
              }}
              className="absolute right-1 top-1 bottom-1 flex items-center gap-1 rounded bg-black/5 px-2.5 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              <ImagePlus className="size-3.5" />
              Add
            </button>
          </div>
        </div>


        {images.length === 0 && !isUploading && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-black/15 bg-[#faf8f5] p-6 text-center transition-colors hover:border-[#d71920] hover:bg-red-50/20"
          >
            <Upload className="size-6 text-black/30" />
            <p className="mt-2 text-xs font-medium text-black/70">
              Click to browse image files or drag & drop them here
            </p>
            <p className="text-[10px] text-black/40">
              Files are automatically uploaded to your Cloudinary storage
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
