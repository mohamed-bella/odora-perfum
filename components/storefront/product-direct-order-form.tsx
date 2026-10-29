"use client";

import { useState, useTransition } from "react";
import {
  Minus,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MessageCircle,
  Phone,
  UserRound,
  MapPin,
} from "lucide-react";

import { createOrderAction } from "@/actions/orders";
import type { Order } from "@/lib/db/orders";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { OWNER_WHATSAPP_NUMBER } from "@/lib/constants";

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

function IconField({
  icon: Icon,
  children,
}: {
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 w-full overflow-hidden rounded-[0.65rem] border border-white/20 bg-white/[0.06] transition-colors focus-within:border-[#f0d797]/70 focus-within:bg-white/[0.1]">
      <span aria-hidden="true" className="flex w-11 shrink-0 items-center justify-center text-white/55">
        <Icon className="size-[18px]" />
      </span>
      {children}
    </div>
  );
}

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
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [customCity, setCustomCity] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const total = product.price * quantity;

  if (product.price <= 0) {
    return (
      <div className="border-t border-white/15 pt-6 text-sm leading-6 text-white/65">
        Prix et disponibilité à confirmer auprès de notre équipe.
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg("Veuillez renseigner votre nom complet.");
      return;
    }
    if (!whatsappNumber.trim() || whatsappNumber.trim().length < 8) {
      setErrorMsg("Veuillez renseigner un numéro WhatsApp valide.");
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
          phone: whatsappNumber.trim(),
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
    const ownerWhatsAppLink = `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Bonjour ODORA, j'ai passé la commande n°${placedOrder.orderNumber} pour ${quantity}x ${product.name} (${formatMoney(
        placedOrder.total
      )}). Merci de confirmer l'expédition.`
    )}`;

    return (
      <section className="border-t border-white/15 pt-7 text-white animate-in fade-in duration-300">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
          <CheckCircle2 className="size-7" />
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">Commande confirmée</p>
          <h3 className="mt-2 text-xl font-extrabold">
            Merci, {placedOrder.customerName} !
          </h3>
          <p className="mt-2 text-xs text-white/60">
            Votre commande <strong className="font-mono text-white">#{placedOrder.orderNumber}</strong> a été enregistrée.
          </p>
        </div>

        {/* Client & Order details summary */}
        <dl className="mt-6 divide-y divide-white/15 border-y border-white/15 text-left text-xs">
          <div className="flex justify-between gap-5 py-3">
            <dt className="text-white/55">Article</dt>
            <dd className="text-right font-bold">{quantity}x {product.name}</dd>
          </div>
          <div className="flex justify-between gap-5 py-3">
            <dt className="text-white/55">Destination</dt>
            <dd className="text-right font-bold">{placedOrder.city}, {placedOrder.address}</dd>
          </div>
          <div className="flex justify-between gap-5 py-3">
            <dt className="text-white/55">WhatsApp client</dt>
            <dd className="text-right font-bold">{placedOrder.phone}</dd>
          </div>
          <div className="flex justify-between gap-5 py-3 text-sm font-bold">
            <dt className="text-white/75">Total à la livraison</dt>
            <dd className="text-[#f0d797]">{formatMoney(placedOrder.total)}</dd>
          </div>
        </dl>

        <div className="pt-5">
          <a
            href={ownerWhatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-cta flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-4 py-3 text-center text-sm font-bold leading-5 transition-colors"
          >
            <MessageCircle className="size-4" />
            <span>Suivre ma commande sur WhatsApp</span>
          </a>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-white/45">
          Une alerte a été transmise en temps réel au responsable ODORA sur WhatsApp. Notre livreur vous contactera par téléphone avant l'arrivée du colis.
        </p>
      </section>
    );
  }

  return (
    <section
      id="direct-order-form"
      className="scroll-mt-32"
    >
      <div className="border-t border-white/15 pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f0d797]">Commander maintenant</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">Livraison à domicile</h2>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">Paiement à la livraison</span>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-5 flex items-center gap-2 border border-red-300/25 bg-red-950/30 p-3 text-[11px] text-red-100">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <div>
          <label htmlFor="order-customer-name" className="sr-only">Nom complet *</label>
          <IconField icon={UserRound}>
            <input
              id="order-customer-name"
              type="text"
              required
              autoComplete="name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nom complet *"
              className="h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-white outline-none placeholder:text-white/50 sm:text-sm"
            />
          </IconField>
        </div>

        <div>
          <label htmlFor="order-whatsapp-number" className="sr-only">Numéro WhatsApp *</label>
          <IconField icon={Phone}>
            <input
              id="order-whatsapp-number"
              type="tel"
              required
              autoComplete="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="Numéro WhatsApp *"
              className="h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-white outline-none placeholder:text-white/50 sm:text-sm"
            />
          </IconField>
          <p className="mt-1.5 ml-1 text-[11px] text-white/50">
            Ce numéro servira à confirmer la commande et organiser la livraison.
          </p>
        </div>

        <div>
          <label htmlFor="order-city" className="sr-only">Ville de livraison *</label>
          <IconField icon={MapPin}>
            <select
              id="order-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-12 min-w-0 flex-1 cursor-pointer border-0 bg-transparent px-3 text-base text-white outline-none sm:text-sm"
            >
              {MOROCCO_CITIES.map((c) => (
                <option key={c} value={c} className="bg-white text-[#29180b]">
                  {c}
                </option>
              ))}
            </select>
          </IconField>
        </div>

        {city === "Autre ville au Maroc" && (
          <div>
            <label htmlFor="order-custom-city" className="sr-only">Précisez votre ville *</label>
            <IconField icon={MapPin}>
              <input
                id="order-custom-city"
                type="text"
                required
                autoComplete="address-level2"
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="Précisez votre ville *"
                className="h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-white outline-none placeholder:text-white/50 sm:text-sm"
              />
            </IconField>
          </div>
        )}

        <div>
          <label htmlFor="order-delivery-address" className="sr-only">Adresse de livraison *</label>
          <IconField icon={MapPin}>
            <input
              id="order-delivery-address"
              type="text"
              required
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Quartier, rue et numéro *"
              className="h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-white outline-none placeholder:text-white/50 sm:text-sm"
            />
          </IconField>
        </div>

        {/* Quantity */}
        <div>
          <label className="mb-1 ml-1 block text-[11px] font-bold uppercase tracking-wider text-white/60">
            Quantité
          </label>
          <div className="flex h-11 w-full items-center justify-between rounded-[0.65rem] border border-white/20 bg-white/[0.06] px-4">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex size-10 cursor-pointer items-center justify-center text-white/70 transition-colors hover:text-white"
              aria-label="Diminuer"
            >
              <Minus className="size-4" />
            </button>
            <span className="text-sm font-bold text-white">{quantity} flacon{quantity > 1 ? "s" : ""}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="flex size-10 cursor-pointer items-center justify-center text-white/70 transition-colors hover:text-white"
              aria-label="Augmenter"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        {/* Total info */}
        <div className="flex items-center justify-between gap-3 border-y border-white/15 py-3 text-xs">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-white/55">Total à la livraison</span>
            <span className="text-[11px] font-semibold text-emerald-300">Livraison offerte partout au Maroc</span>
          </div>
          <span className="shrink-0 whitespace-nowrap text-base font-extrabold text-[#f0d797]">{formatMoney(total)}</span>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="ghost"
          disabled={isPending}
          className="premium-gold-button min-h-12 w-full gap-2 rounded-full border-[#f4d47b]/80 px-4 py-3 text-sm font-bold leading-5 hover:bg-[#d8bb7d] hover:text-[#29180b]"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Confirmation en cours…</span>
            </>
          ) : (
            <>
              <span>Confirmer ma commande</span>
            </>
          )}
        </Button>

        <div className="flex items-center justify-center gap-2 pt-1 text-[10px] text-white/45">
          <ShieldCheck className="size-3.5 text-emerald-300" />
          <span>Règlement en espèces à la livraison après inspection du flacon</span>
        </div>
      </form>
    </section>
  );
}
