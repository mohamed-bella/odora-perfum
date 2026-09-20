"use client";

import { useState, useTransition } from "react";
import {
  Minus,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Truck,
  ShieldCheck,
  MessageCircle,
  PackageCheck,
} from "lucide-react";

import { createOrderAction } from "@/actions/orders";
import type { Order } from "@/lib/db/orders";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

const MOROCCO_CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Tanger",
  "Agadir",
  "Fès",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan",
  "Témara",
  "Mohammédia",
  "El Jadida",
  "Nador",
  "Autre ville au Maroc",
];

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
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [customCity, setCustomCity] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const total = product.price * quantity;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg("Veuillez renseigner votre nom complet.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setErrorMsg("Veuillez renseigner un numéro de téléphone ou WhatsApp valide.");
      return;
    }

    const finalCity = city === "Autre ville au Maroc" ? customCity.trim() : city;
    if (!finalCity) {
      setErrorMsg("Veuillez indiquer votre ville de livraison.");
      return;
    }
    if (!address.trim()) {
      setErrorMsg("Veuillez indiquer votre quartier ou adresse de livraison.");
      return;
    }

    setErrorMsg(null);
    startTransition(async () => {
      try {
        const res = await createOrderAction({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          city: finalCity,
          address: address.trim(),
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

        if (res.ok && res.order) {
          setPlacedOrder(res.order);
        } else {
          setErrorMsg(res.message || "Une erreur est survenue lors de l'enregistrement.");
        }
      } catch (err) {
        console.error("Order submission failed", err);
        setErrorMsg("Une erreur est survenue. Vous pouvez commander directement sur WhatsApp.");
      }
    });
  }

  if (placedOrder) {
    const whatsappLink = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Bonjour ODORA, j'ai passé la commande n°${placedOrder.orderNumber} pour ${quantity}x ${product.name} (${formatMoney(
        placedOrder.total
      )}). Merci de confirmer l'expédition.`
    )}`;

    return (
      <div className="my-6 rounded-2xl border border-emerald-200 bg-[#fafcf9] p-6 shadow-md text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-7" />
        </div>

        <div>
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800 border border-emerald-200 uppercase tracking-wider">
            Commande Confirmée · Paiement à la livraison
          </span>
          <h3 className="text-xl font-extrabold text-black mt-2">
            Merci, {placedOrder.customerName} !
          </h3>
          <p className="text-xs text-black/60 mt-1">
            Votre commande <strong className="text-black font-mono">#{placedOrder.orderNumber}</strong> a été enregistrée avec succès.
          </p>
        </div>

        {/* Client & Order details summary */}
        <div className="rounded-xl bg-white p-4 text-left border border-black/8 space-y-2 text-xs">
          <div className="flex justify-between border-b border-black/5 pb-1.5">
            <span className="text-black/60">Article :</span>
            <span className="font-bold text-black">{quantity}x {product.name}</span>
          </div>
          <div className="flex justify-between border-b border-black/5 pb-1.5">
            <span className="text-black/60">Destination :</span>
            <span className="font-bold text-black">{placedOrder.city}, {placedOrder.address}</span>
          </div>
          <div className="flex justify-between border-b border-black/5 pb-1.5">
            <span className="text-black/60">Téléphone client :</span>
            <span className="font-bold text-black">{placedOrder.phone}</span>
          </div>
          <div className="flex justify-between pt-1 font-bold text-sm">
            <span className="text-black/80">Total à régler à la livraison :</span>
            <span className="text-[#d71920] font-extrabold">{formatMoney(placedOrder.total)}</span>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
          >
            <MessageCircle className="size-4" />
            <span>Suivre ma commande sur WhatsApp</span>
          </a>
        </div>

        <p className="text-[11px] text-black/45 leading-relaxed">
          Une alerte a été transmise en temps réel au responsable ODORA. Notre livreur vous appellera par téléphone avant l'arrivée du colis.
        </p>
      </div>
    );
  }

  return (
    <div
      id="direct-order-form"
      className="my-6 rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.12)] space-y-4 scroll-mt-20"
    >
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-black/8 pb-3">
        <div className="flex items-center gap-2">
          <PackageCheck className="size-4 text-[#d71920]" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-black">
            Commande Express · Paiement à la livraison
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
          <Truck className="size-3 text-emerald-600" />
          Livraison Gratuite
        </span>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2.5 text-[11px] text-red-700">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Full Name */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
            Nom et Prénom <span className="text-[#d71920]">*</span>
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ex. Yassine Bennani"
            className="h-11 w-full rounded-xl border border-black/20 bg-white px-4 text-xs font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
          />
        </div>

        {/* WhatsApp / Phone Number */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
            Numéro de Téléphone / WhatsApp <span className="text-[#d71920]">*</span>
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ex. 06 12 34 56 78 ou +212 6..."
            className="h-11 w-full rounded-xl border border-black/20 bg-white px-4 text-xs font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
          />
        </div>

        {/* City and Email grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
              Ville <span className="text-[#d71920]">*</span>
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-11 w-full rounded-xl border border-black/20 bg-white px-3 text-xs font-medium text-black outline-none focus:border-black transition-colors cursor-pointer"
            >
              {MOROCCO_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
              Email <span className="text-black/35 font-normal">(Optionnel)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              className="h-11 w-full rounded-xl border border-black/20 bg-white px-4 text-xs font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
            />
          </div>
        </div>

        {city === "Autre ville au Maroc" && (
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
              Précisez votre ville <span className="text-[#d71920]">*</span>
            </label>
            <input
              type="text"
              required
              value={customCity}
              onChange={(e) => setCustomCity(e.target.value)}
              placeholder="Entrez votre localité au Maroc"
              className="h-11 w-full rounded-xl border border-black/20 bg-white px-4 text-xs font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
            />
          </div>
        )}

        {/* Delivery Address */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
            Adresse de livraison <span className="text-[#d71920]">*</span>
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Quartier, Rue, N° de maison ou appartement"
            className="h-11 w-full rounded-xl border border-black/20 bg-white px-4 text-xs font-medium text-black placeholder:text-black/35 outline-none focus:border-black transition-colors"
          />
        </div>

        {/* Quantity (qte) */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1 ml-1">
            Quantité
          </label>
          <div className="flex h-11 w-full items-center justify-between rounded-xl border border-black/20 bg-white px-4">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="text-black/60 hover:text-black cursor-pointer p-1 transition-colors"
              aria-label="Diminuer"
            >
              <Minus className="size-4" />
            </button>
            <span className="text-sm font-bold text-black">{quantity} flacon{quantity > 1 ? "s" : ""}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="text-black/60 hover:text-black cursor-pointer p-1 transition-colors"
              aria-label="Augmenter"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        {/* Total info */}
        <div className="flex items-center justify-between rounded-xl bg-[#faf8f5] px-4 py-2.5 text-xs">
          <div>
            <span className="text-black/50 block text-[10px] uppercase font-bold tracking-wider">Total à la livraison</span>
            <span className="text-emerald-700 font-semibold text-[11px]">Livraison offerte partout au Maroc</span>
          </div>
          <span className="font-extrabold text-base text-[#d71920]">{formatMoney(total)}</span>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isPending}
          className="h-12 sm:h-13 w-full rounded-full bg-[#d71920] hover:bg-[#b5141a] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Enregistrement de la commande…</span>
            </>
          ) : (
            <>
              <span>Confirmer ma Commande · {formatMoney(total)}</span>
            </>
          )}
        </Button>

        <div className="flex items-center justify-center gap-2 text-[10px] text-black/45 pt-1">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          <span>Règlement en espèces à la livraison après inspection du flacon</span>
        </div>
      </form>
    </div>
  );
}
