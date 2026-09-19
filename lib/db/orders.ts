import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export type OrderItemInput = {
  productId?: string;
  name: string;
  size?: string;
  price: number;
  quantity: number;
  image?: string;
};

export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  notes?: string;
  paymentMethod: "CASH_ON_DELIVERY";
  status: OrderStatus;
  items: OrderItemInput[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  updatedAt: string;
};

function getFilePath(): string {
  return resolve(process.cwd(), "data", "orders.json");
}

export function getOrders(): Order[] {
  const filePath = getFilePath();
  try {
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
    }
  } catch (err) {
    console.error("Failed to read orders.json", err);
  }
  return [];
}

export function saveOrders(orders: Order[]): void {
  try {
    const dir = resolve(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(getFilePath(), JSON.stringify(orders, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write orders.json", err);
  }
}

export function getOrderById(id: string): Order | null {
  const orders = getOrders();
  return orders.find((o) => o.id === id || o.orderNumber === id) ?? null;
}

export function addOrder(
  data: Omit<Order, "id" | "orderNumber" | "createdAt" | "updatedAt" | "status"> & {
    status?: OrderStatus;
  }
): Order {
  const current = getOrders();
  const timestamp = Date.now();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `OD-${String(timestamp).slice(-4)}-${randomSuffix}`;

  const now = new Date().toISOString();
  const newOrder: Order = {
    ...data,
    id: `ord-${timestamp}`,
    orderNumber,
    status: data.status ?? "PENDING",
    createdAt: now,
    updatedAt: now,
  };

  current.unshift(newOrder);
  saveOrders(current);
  return newOrder;
}

export function updateOrderStatus(id: string, status: OrderStatus): Order | null {
  const current = getOrders();
  const target = current.find((o) => o.id === id);
  if (target) {
    target.status = status;
    target.updatedAt = new Date().toISOString();
    saveOrders(current);
    return target;
  }
  return null;
}

export function deleteOrder(id: string): boolean {
  const current = getOrders();
  const filtered = current.filter((o) => o.id !== id);
  if (filtered.length !== current.length) {
    saveOrders(filtered);
    return true;
  }
  return false;
}
