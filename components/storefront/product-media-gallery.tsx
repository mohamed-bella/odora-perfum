"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductMediaGalleryProps {
  images: string[];
  name: string;
}

function skipImageOptimization(src: string) {
  return (!src.startsWith("/") && !src.includes("res.cloudinary.com")) || /\.gif(?:[?#]|$)/i.test(src);
}

export function ProductMediaGallery({ images, name }: ProductMediaGalleryProps) {
  const availableImages = [...new Set(images.filter((image) => image?.trim()))];
  const allImages = availableImages.length ? availableImages : ["/images/odora-bottle-real.png"];
  const [activeIndex, setActiveIndex] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  function goToImage(index: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const nextIndex = Math.max(0, Math.min(index, allImages.length - 1));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollTo({ left: nextIndex * viewport.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function updateActiveImage() {
    const viewport = viewportRef.current;
    if (!viewport || !viewport.clientWidth) return;

    const nextIndex = Math.max(0, Math.min(allImages.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth)));
    setActiveIndex((current) => current === nextIndex ? current : nextIndex);
  }

  return (
    <section aria-label={`Photos de ${name}`} aria-roledescription="carrousel" className="w-full">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-white">
        <div
          ref={viewportRef}
          onScroll={updateActiveImage}
          tabIndex={allImages.length > 1 ? 0 : undefined}
          aria-label={allImages.length > 1 ? "Galerie de photos du parfum" : undefined}
          className="flex aspect-square max-h-[560px] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#b78e46] [&::-webkit-scrollbar]:hidden sm:aspect-[1.15/1]"
        >
          {allImages.map((src, index) => (
            <div
              key={`${src}-${index}`}
              role="group"
              aria-roledescription="photo"
              aria-label={`${index + 1} sur ${allImages.length}`}
              className="relative h-full w-full shrink-0 snap-center"
            >
              <Image
                src={src}
                alt={`${name} — photo ${index + 1}`}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                unoptimized={skipImageOptimization(src)}
                sizes="(max-width: 1023px) 100vw, (max-width: 1380px) 55vw, 700px"
                className="object-contain p-8 sm:p-10"
              />
            </div>
          ))}
        </div>

        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToImage(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Photo précédente"
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#7f1d1d]/15 bg-white/95 text-[#74161c] shadow-sm transition-colors hover:bg-[#f9f2e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a67c32] disabled:opacity-40"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goToImage(activeIndex + 1)}
              disabled={activeIndex === allImages.length - 1}
              aria-label="Photo suivante"
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#7f1d1d]/15 bg-white/95 text-[#74161c] shadow-sm transition-colors hover:bg-[#f9f2e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a67c32] disabled:opacity-40"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <p aria-live="polite" aria-atomic="true" className="absolute bottom-3 right-3 rounded-full bg-[#74161c]/90 px-3 py-1.5 text-[10px] font-semibold text-white">
              {activeIndex + 1} / {allImages.length}
            </p>
          </>
        )}
      </div>

      {allImages.length > 1 && (
        <div className="mt-3 overflow-x-auto pb-1 [scrollbar-width:thin]" aria-label="Choisir une photo">
          <div className="flex w-max min-w-full justify-center gap-2 px-1 pt-1">
            {allImages.map((src, index) => (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => goToImage(index)}
                aria-label={`Afficher la photo ${index + 1} sur ${allImages.length}`}
                aria-pressed={index === activeIndex}
                className={`relative size-14 shrink-0 overflow-hidden rounded-[0.6rem] border-2 bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0d797] ${
                  index === activeIndex ? "border-[#e5c67e]" : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  unoptimized={skipImageOptimization(src)}
                  sizes="56px"
                  className="object-contain p-1"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
