"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import {
  Search,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
  MessageCircle,
  Trash2,
  AlertCircle,
  MapPin,
  Calendar,
} from "lucide-react";

import { updateOrderStatusAction, deleteOrderAction } from "@/actions/orders";
import type { Order, OrderStatus } from "@/lib/db/orders";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface OrdersManagerProps {
  initialOrders: Order[];
}

const statusBadges: Record<OrderStatus, { label: string; className: string; icon: typeof Clock }> = {
  PENDING: { label: "Pending", className: "bg-amber-100 text-amber-900 border-amber-300", icon: Clock },
  CONFIRMED: { label: "Confirmed", className: "bg-blue-100 text-blue-900 border-blue-300", icon: CheckCircle2 },
  SHIPPED: { label: "In Transit / Shipped", className: "bg-purple-100 text-purple-900 border-purple-300", icon: Truck },
  DELIVERED: { label: "Delivered & Paid", className: "bg-emerald-100 text-emerald-900 border-emerald-300", icon: PackageCheck },
  CANCELLED: { label: "Cancelled", className: "bg-red-100 text-red-900 border-red-300", icon: XCircle },
};

export function OrdersManager({ initialOrders }: OrdersManagerProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  function handleStatusChange(id: string, newStatus: OrderStatus) {
    startTransition(async () => {
      try {
        const res = await updateOrderStatusAction(id, newStatus);
        if (res.ok && res.order) {
          setOrders((prev) => prev.map((o) => (o.id === id ? res.order! : o)));
          setToast({ ok: true, message: res.message });
        } else {
          setToast({ ok: false, message: res.message });
        }
      } catch (err) {
        console.error("Status update error", err);
        setToast({ ok: false, message: "Failed to update order status." });
      }
    });
  }

  function handleDelete(id: string, orderNumber: string) {
    if (!confirm(`Permanently delete order ${orderNumber}?`)) return;

    startTransition(async () => {
      try {
        const res = await deleteOrderAction(id);
        if (res.ok) {
          setOrders((prev) => prev.filter((o) => o.id !== id));
          setToast({ ok: true, message: `Order ${orderNumber} deleted.` });
        } else {
          setToast({ ok: false, message: res.message });
        }
      } catch (err) {
        console.error("Delete order error", err);
      }
    });
  }

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.includes(q) ||
      o.city.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`flex items-center justify-between rounded-lg p-3.5 text-xs font-medium ${
            toast.ok
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.ok ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-black/40 hover:text-black cursor-pointer font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-black/10 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                statusFilter === st
                  ? "bg-black text-white"
                  : "bg-black/5 text-black/60 hover:bg-black/10 hover:text-black"
              }`}
            >
              {st} {st === "ALL" ? `(${orders.length})` : `(${orders.filter((o) => o.status === st).length})`}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px] flex-1 sm:flex-initial">
          <Search className="absolute left-3 top-2.5 size-3.5 text-black/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, phone, city…"
            className="h-9 w-full rounded-lg border border-black/15 bg-white pl-8 pr-3 text-xs outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-black/15 bg-white p-16 text-center">
          <ShoppingBag className="mx-auto size-10 text-black/25" />
          <p className="mt-3 text-sm font-bold text-black">No orders found</p>
          <p className="mt-1 text-xs text-black/45">
            {orders.length === 0
              ? "New orders placed on your store will appear here in real-time."
              : "No orders matching your current filter criteria."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const badge = statusBadges[order.status] ?? statusBadges.PENDING;
            const StatusIcon = badge.icon;
            const whatsappDigits = order.phone.replace(/[^0-9]/g, "");
            const whatsappLink = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
              `Salam ${order.customerName}, c'est ODORA au sujet de votre commande #${order.orderNumber}.`
            )}`;

            return (
              <div
                key={order.id}
                className="overflow-hidden rounded-xl border border-black/10 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/8 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-extrabold text-black">
                      #{order.orderNumber}
                    </span>
                    <Badge variant="outline" className={`gap-1 text-[11px] font-bold py-0.5 px-2.5 border ${badge.className}`}>
                      <StatusIcon className="size-3" />
                      <span>{badge.label}</span>
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-black/50">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3.5" />
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="font-bold text-black text-sm">
                      {formatMoney(order.total)}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="mt-4 grid gap-6 md:grid-cols-[1.2fr_1.8fr]">
                  {/* Customer Information */}
                  <div className="space-y-2.5 text-xs text-black/75">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-bold text-black">{order.customerName}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                          >
                            <MessageCircle className="size-3.5" />
                            <span>{order.phone}</span>
                          </a>
                        </div>
                        {order.email && <p className="text-black/55">{order.email}</p>}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#faf8f5] p-3 border border-black/8 space-y-1">
                      <p className="flex items-center gap-1 font-semibold text-black">
                        <MapPin className="size-3.5 text-[#d71920]" />
                        <span>{order.city}</span>
                      </p>
                      <p className="text-black/60 pl-4">{order.address}</p>
                      {order.notes && (
                        <p className="text-amber-800 italic pl-4 pt-1 border-t border-black/5 text-[11px]">
                          Note: &quot;{order.notes}&quot;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Items Ordered */}
                  <div className="space-y-3">
                    <div className="divide-y divide-black/8 rounded-lg border border-black/8 bg-white p-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-3">
                            {item.image && (
                              <div className="relative size-10 overflow-hidden rounded bg-[#f5efe6]">
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  fill
                                  sizes="40px"
                                  className="object-contain p-1"
                                />
                              </div>
                            )}
                            <div>
                              <p className="text-xs font-bold text-black">{item.name}</p>
                              <p className="text-[11px] text-black/50">
                                {item.size || "100 ml"} · Qty: {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-black">
                            {formatMoney(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Status Changer & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-black/50">
                          Update Status:
                        </span>
                        <select
                          value={order.status}
                          disabled={isPending}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                          className="h-8 rounded-lg border border-black/15 bg-white px-2 text-xs font-semibold text-black outline-none focus:border-black cursor-pointer"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="SHIPPED">In Transit / Shipped</option>
                          <option value="DELIVERED">Delivered & Paid</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={whatsappLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                        >
                          <MessageCircle className="size-3.5" />
                          <span>WhatsApp Client</span>
                        </a>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleDelete(order.id, order.orderNumber)}
                          className="h-8 text-black/40 hover:text-red-600"
                          title="Delete order"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
