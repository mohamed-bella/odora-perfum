"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductMediaGalleryProps {
  images: string[];
  name: string;
}

export function ProductMediaGallery({ images, name }: ProductMediaGalleryProps) {
  // Ensure we have a valid list of images, fallback to default bottle if empty
  const allImages = (images && images.length > 0)
    ? images.filter(Boolean)
    : ["/images/odora-bottle-real.png"];

  const [activeIndex, setActiveIndex] = useState(0);

  const currentImage = allImages[activeIndex] || allImages[0];

  function nextImage() {
    setActiveIndex((prev) => (prev + 1) % allImages.length);
  }

  function prevImage() {
    setActiveIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-3">
      {/* Main Feature Image Container — Smaller, compact height */}
      <div className="group relative h-[300px] sm:h-[360px] w-full overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xs">
        <Image
          key={currentImage}
          src={currentImage}
          alt={`${name} - view ${activeIndex + 1}`}
          fill
          priority={activeIndex === 0}
          unoptimized={!currentImage.startsWith("/") && !currentImage.includes("res.cloudinary.com")}
          sizes="(max-width: 640px) 100vw, 420px"
          className="object-contain p-6 drop-shadow-md transition-all duration-500 ease-out"
        />

        {/* Previous / Next Arrow Controls (shown when > 1 image) */}
        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-black shadow-md backdrop-blur-xs opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-black shadow-md backdrop-blur-xs opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>

            {/* Indicator pill */}
            <div className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white backdrop-blur-xs">
              {activeIndex + 1} / {allImages.length}
            </div>
          </>
        )}
      </div>

      {/* Interactive Thumbnails Carousel (when there is more than 1 image) */}
      {allImages.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {allImages.map((imgSrc, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${imgSrc}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? "border-black ring-2 ring-black/25 bg-white shadow-xs scale-105"
                    : "border-black/10 bg-white hover:border-black/30 opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={imgSrc}
                  alt={`${name} thumbnail ${idx + 1}`}
                  fill
                  unoptimized={!imgSrc.startsWith("/") && !imgSrc.includes("res.cloudinary.com")}
                  sizes="56px"
                  className="object-contain p-1.5"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
