"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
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
    const updateVisibility = () => {
      const target = document.getElementById(targetId);
      const actions = document.getElementById("product-actions");
      if (!target?.querySelector("form") || !actions) {
        setIsVisible(false);
        return;
      }

      const formRect = target.getBoundingClientRect();
      const formInView = formRect.top < window.innerHeight && formRect.bottom > 0;
      const actionsAboveViewport = actions.getBoundingClientRect().bottom < 100;
      setIsVisible(actionsAboveViewport && !formInView);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, [targetId]);

  function handleScrollToForm() {
    const el = document.getElementById(targetId);
    if (el) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  if (price <= 0 || !isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-4 right-4 z-40 lg:hidden animate-in fade-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none">
      <button
        type="button"
        onClick={handleScrollToForm}
        className="premium-gold-button flex min-h-14 w-full items-center justify-between gap-3 rounded-full px-5"
        aria-label={`Aller au formulaire de commande, prix unitaire ${formatMoney(price)}`}
      >
        <span className="flex min-w-0 items-center gap-2 text-left">
          <ShoppingBag className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate text-sm font-bold">Commander</span>
        </span>
        <span className="shrink-0 whitespace-nowrap text-sm font-extrabold">{formatMoney(price)}</span>
      </button>
    </div>
  );
}
