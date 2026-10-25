"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { ProductCard } from "@/components/storefront/product-card";
import type { StoreProduct } from "@/lib/db/products";

interface ProductSliderProps {
  title: string;
  eyebrow?: string;
  products: StoreProduct[];
  viewAllHref: string;
  viewAllLabel?: string;
  sectionTone?: "white" | "light";
}

export function ProductSlider({
  title,
  eyebrow,
  products,
  viewAllHref,
  viewAllLabel,
  sectionTone = "white",
}: ProductSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = trackRef.current;
    if (!el) return;

    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll, products]);

  const scroll = (direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.75, 300);
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section
      className={`py-12 sm:py-16 border-b border-white/10 ${
        sectionTone === "light" ? "bg-[#8b1e24]" : "bg-[#74161c]"
      }`}
    >
      <div className="page-shell">
        {/* Section Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d71920]">
                {eyebrow}
              </p>
            )}
            <div className="mt-1 flex items-center gap-3">
              <h2 className="text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                {title}
              </h2>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-xs font-bold text-white/80">
                {products.length}
              </span>
            </div>
          </div>

          {/* Navigation Arrows (Desktop & Mobile) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              className="flex size-9 sm:size-10 items-center justify-center rounded-full border border-black/15 bg-white text-black shadow-2xs transition-all hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-25 active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="size-4 sm:size-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              className="flex size-9 sm:size-10 items-center justify-center rounded-full border border-black/15 bg-white text-black shadow-2xs transition-all hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-25 active:scale-95 cursor-pointer"
            >
              <ChevronRight className="size-4 sm:size-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Track */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-6"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="h-full w-[240px] min-w-[240px] shrink-0 snap-start sm:w-[270px] sm:min-w-[270px] md:w-[290px] md:min-w-[290px] lg:w-[310px] lg:min-w-[310px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        {/* View All Button Under the Slider */}
        <div className="mt-8 flex justify-center sm:mt-10">
          <Link
            href={viewAllHref}
            className="group inline-flex items-center gap-2.5 rounded-full border-2 border-black bg-white px-7 py-3 text-xs font-extrabold uppercase tracking-[0.15em] text-black shadow-xs transition-all hover:bg-black hover:text-white hover:shadow-md active:scale-98"
          >
            <span>{viewAllLabel ?? `Tout voir dans ${title}`}</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
