"use client";

import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { StoreProduct } from "@/lib/db/products";
import { useCartStore } from "@/lib/stores/cart";
import { cn } from "cn";

export function AddToCart({ product, compact = false, className }: { product: StoreProduct; compact?: boolean; className?: string }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <Button
      type="button"
      disabled={product.stock === 0 || product.price <= 0}
      onClick={() =>
        addItem({
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
          size: product.size,
        })
      }
      className={cn(
        className ?? (compact
          ? "premium-gold-button h-9 rounded-full px-4 text-xs font-bold uppercase tracking-wider"
          : "premium-gold-button h-12 w-full rounded-full text-xs font-bold uppercase tracking-wider")
      )}
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      {product.stock === 0 ? "Rupture de stock" : product.price <= 0 ? "Prix sur demande" : "Ajouter au panier"}
    </Button>
  );
}
