"use client";

import { useState, useTransition } from "react";
import { Minus, Plus, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

import { createOrderAction } from "@/actions/orders";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface ProductDirectOrderFormProps {
  product: {
    id: string;
    name: string;
    size: string;
    price: number;
    images: string[];
    slug: string;
  };
}

export function ProductDirectOrderForm({ product }: ProductDirectOrderFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<boolean>(false);

  const total = product.price * quantity;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Veuillez renseigner votre nom.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Veuillez renseigner un email valide.");
      return;
    }

    setErrorMsg(null);
    startTransition(async () => {
      try {
        const res = await createOrderAction({
          customerName: name.trim(),
          email: email.trim(),
          items: [
            {
              productId: product.id,
              name: product.name,
              size: product.size,
              price: product.price,
              quantity,
              image: product.images?.[0] || "/images/odora-bottle-real.png",
            },
          ],
        });

        if (res.ok) {
          setConfirmed(true);
        } else {
          setErrorMsg(res.message || "Une erreur est survenue.");
        }
      } catch (err) {
        console.error("Order submission failed", err);
        setErrorMsg("Une erreur est survenue. Veuillez réessayer.");
      }
    });
  }

  if (confirmed) {
    return (
      <div className="my-6 rounded-2xl border border-black/10 bg-white p-6 shadow-[0_18px_45px_rgba(0,0,0,0.16)] text-center space-y-2">
        <CheckCircle2 className="size-6 text-emerald-600 mx-auto" />
        <p className="text-xs font-bold text-black">Merci, {name} !</p>
        <p className="text-[11px] text-black/50">
          Votre commande pour {quantity}x {product.name} a été enregistrée.
        </p>
      </div>
    );
  }

  return (
    <div id="direct-order-form" className="my-6 rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.16)] space-y-4 scroll-mt-20">
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2.5 text-[11px] text-red-700">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1.5 ml-2">
            Nom complet
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Votre nom complet"
            className="h-12 w-full rounded-full border-2 border-black/20 bg-white px-5 text-sm font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1.5 ml-2">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            className="h-12 w-full rounded-full border-2 border-black/20 bg-white px-5 text-sm font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
          />
        </div>

        {/* Quantity (qte) */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1.5 ml-2">
            Quantité
          </label>
          <div className="flex h-12 w-full items-center justify-between rounded-full border-2 border-black/20 bg-white px-5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="text-black/60 hover:text-black cursor-pointer p-1.5 transition-colors"
              aria-label="Diminuer"
            >
              <Minus className="size-4" />
            </button>
            <span className="text-sm font-bold text-black">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="text-black/60 hover:text-black cursor-pointer p-1.5 transition-colors"
              aria-label="Augmenter"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        {/* Total info */}
        <div className="flex items-center justify-between px-2 pt-1 text-xs text-black/70">
          <span className="font-medium">Total:</span>
          <span className="font-extrabold text-sm text-black">{formatMoney(total)}</span>
        </div>

        {/* Red Button */}
        <Button
          type="submit"
          disabled={isPending}
          className="h-12 sm:h-13 w-full rounded-full bg-[#d71920] hover:bg-[#b5141a] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            `Commander · ${formatMoney(total)}`
          )}
        </Button>
      </form>
    </div>
  );
}
