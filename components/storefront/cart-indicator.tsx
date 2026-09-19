"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCartStore } from "@/lib/stores/cart";

export function CartIndicator() {
  const [mounted, setMounted] = useState(false);
  const count = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));

  useEffect(() => setMounted(true), []);

  return (
    <Link href="/cart" className="relative p-2" aria-label={`Shopping bag with ${mounted ? count : 0} items`}>
      <ShoppingBag className="size-[18px]" aria-hidden="true" />
      {mounted && count > 0 ? (
        <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#c9a96e] text-[9px] font-bold text-black">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
