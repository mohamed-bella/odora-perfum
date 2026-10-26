"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Truck,
  MessageCircle,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import { createOrderAction } from "@/actions/orders";
import type { Order } from "@/lib/db/orders";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { ODORA_WHATSAPP_NUMBER } from "@/lib/constants";
import { useCartStore } from "@/lib/stores/cart";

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

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  // Form states
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [customCity, setCustomCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="page-shell min-h-[60vh] py-20 text-sm text-black/40">
        Préparation de votre panier…
      </div>
    );
  }

  // Order Success Screen
  if (placedOrder) {
    const whatsappLink = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Bonjour ODORA, j'ai passé la commande n°${placedOrder.orderNumber} pour un montant de ${formatMoney(
        placedOrder.total
      )}. Merci de confirmer ma livraison.`
    )}`;

    return (
      <section className="page-shell min-h-[70vh] py-16 sm:py-24 max-w-2xl mx-auto">
        <div className="rounded-2xl border border-black/10 bg-white p-8 sm:p-12 shadow-sm text-center space-y-6">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-8" />
          </div>

          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
              Commande Confirmée · Paiement à la livraison
            </span>
            <h1 className="display-title mt-3 text-3xl sm:text-4xl font-extrabold text-black">
              Merci, {placedOrder.customerName} !
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-black/60">
              Votre commande <strong className="text-black font-mono">n°{placedOrder.orderNumber}</strong> a bien été enregistrée et transmise à notre équipe logistique.
            </p>
          </div>

          {/* Order Summary box */}
          <div className="rounded-xl bg-[#faf8f5] p-5 text-left border border-black/8 space-y-3">
            <div className="flex justify-between items-center border-b border-black/8 pb-2 text-xs">
              <span className="font-semibold text-black/60">Destination :</span>
              <span className="font-bold text-black">{placedOrder.city}, {placedOrder.address}</span>
            </div>
            <div className="flex justify-between items-center border-b border-black/8 pb-2 text-xs">
              <span className="font-semibold text-black/60">Téléphone de contact :</span>
              <span className="font-bold text-black">{placedOrder.phone}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-black/60">Montant total :</span>
              <span className="font-extrabold text-black text-sm">{formatMoney(placedOrder.total)}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-emerald-700 shadow-sm"
            >
              <MessageCircle className="size-4" />
              <span>Suivre ma commande sur WhatsApp</span>
            </a>

            <Link
              href="/store"
              className="flex h-12 w-full items-center justify-center rounded-full border border-black/15 bg-white text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-black hover:text-white"
            >
              Continuer mes achats
            </Link>
          </div>

          <p className="text-[11px] text-black/40">
            Une notification a été automatiquement transmise à l'équipe ODORA. Notre livreur vous appellera avant la livraison.
          </p>
        </div>
      </section>
    );
  }

  function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    const finalCity = city === "Autre ville au Maroc" ? customCity.trim() : city;
    if (!finalCity) {
      setErrorMsg("Veuillez préciser votre ville de livraison.");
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
          notes: notes.trim() || undefined,
          items: items.map((it) => ({
            productId: it.id,
            name: it.name,
            size: it.size,
            price: it.price,
            quantity: it.quantity,
            image: it.image,
          })),
        });

        if (res.ok && res.order) {
          clearCart();
          setPlacedOrder(res.order);
        } else {
          setErrorMsg(res.message || "Échec de l'enregistrement de votre commande.");
        }
      } catch (err) {
        console.error("Order submission failed", err);
        setErrorMsg("Erreur réseau. Veuillez nous contacter directement sur WhatsApp.");
      }
    });
  }

  return (
    <section className="page-shell min-h-[70vh] py-12 sm:py-20">
      <p className="eyebrow">Votre Sélection</p>
      <h1 className="display-title mt-2 text-4xl sm:text-5xl font-extrabold text-black">
        Mon Panier
      </h1>

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-black/10 bg-white py-16 px-6 text-center shadow-xs">
          <p className="display-title text-2xl sm:text-3xl font-bold text-black">Votre panier est vide.</p>
          <p className="mt-2 text-xs sm:text-sm text-black/50">
            Découvrez notre sélection de parfums 100% originaux issus des stocks directs.
          </p>
          <Link
            href="/store"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-black px-7 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-black/80"
          >
            Découvrir la collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Column: Cart Items List */}
          <div className="space-y-6">
            <div className="divide-y divide-black/10 border-y border-black/10">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="grid grid-cols-[90px_1fr] gap-5 py-5 sm:grid-cols-[110px_1fr_auto]"
                >
                  <Link
                    href={`/store/${item.slug}`}
                    className="relative aspect-square rounded-xl bg-white border border-black/8 overflow-hidden p-2 flex items-center justify-center"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="110px"
                      className="object-contain p-1"
                    />
                  </Link>

                  <div className="py-1">
                    <Link
                      href={`/store/${item.slug}`}
                      className="text-base font-bold text-black hover:text-[#d71920] transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-black/45">{item.size || "100 ml"}</p>
                    <p className="mt-3 text-sm font-semibold text-black">
                      {formatMoney(item.price)}
                    </p>

                    <div className="mt-3 inline-flex items-center rounded-full border border-black/15 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-black/5 rounded-l-full cursor-pointer"
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="min-w-7 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-black/5 rounded-r-full cursor-pointer"
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </div>

                  <div className="col-start-2 flex items-center justify-between gap-6 sm:col-start-auto sm:flex-col sm:items-end sm:py-1">
                    <p className="text-sm font-bold text-black">
                      {formatMoney(item.price * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-black/35 hover:text-red-600 transition-colors cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-black/8 bg-[#faf8f5] p-4 text-xs text-black/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                <span>Stock Direct 100% Original</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-emerald-600 shrink-0" />
                <span>Livraison Gratuite au Maroc</span>
              </div>
            </div>
          </div>

          {/* Right Column: Checkout Form (Cash on Delivery) */}
          <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 border border-emerald-200">
                Paiement à la livraison
              </span>
              <h2 className="display-title mt-2 text-2xl font-extrabold text-black">
                Coordonnées de livraison
              </h2>
              <p className="mt-1 text-xs text-black/50">
                Aucun paiement à l'avance. Vous réglez en espèces après vérification de votre colis à la réception.
              </p>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="size-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                  Nom complet <span className="text-[#d71920]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Youssef El Mansouri"
                  className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                  Numéro WhatsApp / Téléphone <span className="text-[#d71920]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex. 06 45 44 32 31 ou +212 645 443 231"
                  className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                    Ville <span className="text-[#d71920]">*</span>
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-10 w-full rounded-lg border border-black/15 bg-white px-2.5 text-xs outline-none focus:border-black cursor-pointer font-medium"
                  >
                    {MOROCCO_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                    Email <span className="text-black/35 font-normal">(Optionnel)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@email.com"
                    className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
                  />
                </div>
              </div>

              {city === "Autre ville au Maroc" && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                    Précisez votre ville <span className="text-[#d71920]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="Entrez votre ville ou localité"
                    className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                  Adresse de livraison <span className="text-[#d71920]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Quartier, Rue, N° d'appartement ou résidence"
                  className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-black/65 mb-1">
                  Remarques / Heure de livraison souhaitée <span className="text-black/35 font-normal">(Optionnel)</span>
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex. Appeler avant de livrer, livraison l'après-midi"
                  className="h-9 w-full rounded-lg border border-black/15 bg-white px-3 text-xs outline-none focus:border-black"
                />
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-black/10 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-black/60">
                  <span>Sous-total :</span>
                  <span>{formatMoney(total)}</span>
                </div>
                <div className="flex justify-between text-black/60">
                  <span>Livraison directe (Maroc) :</span>
                  <span className="font-semibold text-emerald-700">Gratuite / Offerte</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-black/10 text-sm font-extrabold text-black">
                  <span>Montant total (MAD) :</span>
                  <span className="text-lg text-[#d71920]">{formatMoney(total)}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <Button
                type="submit"
                disabled={isPending || items.length === 0}
                className="h-12 w-full rounded-full bg-black hover:bg-black/85 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Enregistrement de la commande…</span>
                  </>
                ) : (
                  <>
                    <span>Confirmer la commande (Paiement à la livraison)</span>
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
