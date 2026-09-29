"use client";

import { useEffect, useState } from "react";
import { ArrowUp, PackageCheck } from "lucide-react";
import { formatMoney } from "@/lib/format";

interface MobileStickyOrderBarProps {
  price: number;
  targetId?: string;
}

export function MobileStickyOrderBar({
  price,
  targetId = "direct-order-form",
}: MobileStickyOrderBarProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return;

    // Use IntersectionObserver to detect when the order form is outside the viewport
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show fixed button when the form is NOT currently intersecting the screen
        // and user has scrolled down past the top of the page
        const isBelow = window.scrollY > 300;
        setIsVisible(!entry.isIntersecting && isBelow);
      },
      {
        threshold: 0.1,
      }
    );

    observer.observe(targetElement);

    const handleScroll = () => {
      const rect = targetElement.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      const scrolledEnough = window.scrollY > 250;
      setIsVisible(!inView && scrolledEnough);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [targetId]);

  function handleScrollToForm() {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      // Optional focus on the name input
      const firstInput = el.querySelector("input");
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 400);
      }
    }
  }

  if (price <= 0 || !isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 lg:hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      <button
        type="button"
        onClick={handleScrollToForm}
        className="flex h-13 w-full items-center justify-between rounded-full bg-[#d71920] px-6 text-white shadow-[0_10px_35px_rgba(215,25,32,0.45)] active:scale-[0.98] transition-all cursor-pointer"
        aria-label="Retour au formulaire de commande"
      >
        <div className="flex items-center gap-2 text-left">
          <PackageCheck className="size-5 shrink-0 text-white" />
          <div className="leading-tight">
            <p className="text-[10px] uppercase font-bold tracking-wider text-white/80">
              Paiement à la livraison
            </p>
            <p className="text-xs font-extrabold text-white">
              Commander · {formatMoney(price)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-white/20 py-1.5 px-3 text-[11px] font-extrabold uppercase tracking-wider text-white">
          <span>Commander</span>
          <ArrowUp className="size-3.5" />
        </div>
      </button>
    </div>
  );
}
