import http from "node:http";
import type { Order } from "@/lib/db/orders";
import { formatMoney } from "@/lib/format";
import { OWNER_WHATSAPP_NUMBER } from "@/lib/constants";


export const CONSTANT_OWNER_WHATSAPP = OWNER_WHATSAPP_NUMBER; // "212645443231"
const DEFAULT_GATEWAY_HOST = "oh7zhjgm4frt4vhfzpslame9.46.225.98.116.sslip.io";
const GATEWAY_FALLBACK_IP = "46.225.98.116";
const DEFAULT_TOKEN = "dev_token";



/**
 * Normalise a phone number for the WhatsApp Gateway (digits only, e.g. 212645443231).
 */
export function normalizeWhatsAppNumber(raw: string): string {
  let cleaned = raw.replace(/[^0-9]/g, "");
  // If Moroccan local format 06... or 07...
  if (cleaned.startsWith("0") && (cleaned.startsWith("06") || cleaned.startsWith("07") || cleaned.startsWith("05"))) {
    cleaned = `212${cleaned.substring(1)}`;
  }
  return cleaned;
}

/**
 * Builds the French notification text message sent to the store owner.
 */
export function formatOrderOwnerMessage(order: Order): string {
  const itemsText = order.items
    .map((it, idx) => `  ${idx + 1}. *${it.name}*${it.size ? ` (${it.size})` : ""}\n     • Quantité : *x${it.quantity}*\n     • Prix unitaire : ${formatMoney(it.price)}\n     • Sous-total : *${formatMoney(it.price * it.quantity)}*`)
    .join("\n\n");

  const clientPhoneClean = normalizeWhatsAppNumber(order.phone);
  const clientWaLink = clientPhoneClean ? `https://wa.me/${clientPhoneClean}` : "";

  return (
    `🚨 *NOUVELLE COMMANDE REÇUE (ODORA)* 🚨\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📦 *Réf. Commande :* #${order.orderNumber}\n` +
    `📅 *Date :* ${new Date().toLocaleString("fr-FR", { timeZone: "Africa/Casablanca" })} (Maroc)\n` +
    `💳 *Mode :* Paiement à la livraison (COD)\n\n` +
    `👤 *COORDONNÉES CLIENT :*\n` +
    `• *Nom complet :* ${order.customerName}\n` +
    `• *Téléphone / WhatsApp :* ${order.phone}${clientWaLink ? `\n• *Lien WhatsApp direct :* ${clientWaLink}` : ""}\n` +
    (order.email ? `• *Email :* ${order.email}\n` : "") +
    `• *Ville :* ${order.city}\n` +
    `• *Adresse de livraison :* ${order.address}\n` +
    (order.notes ? `• *Remarques client :* _"${order.notes}"_\n` : "") +
    `\n🛍️ *PARFUM(S) COMMANDÉ(S) :*\n` +
    `${itemsText}\n\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `🚚 *Livraison :* Gratuite / Offerte (Stock Direct)\n` +
    `💰 *TOTAL À ENCAISSER :* *${formatMoney(order.total)}*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⚡ _Veuillez contacter le client pour confirmer l'expédition du colis._`
  );
}

/**
 * Sends a raw WhatsApp message via the production Baileys WhatsApp Gateway.
 */
export async function sendWhatsAppMessageDirect({
  to,
  message,
}: {
  to: string;
  message: string;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const token = process.env.WHATSAPP_GATEWAY_TOKEN || DEFAULT_TOKEN;
  const targetNumber = normalizeWhatsAppNumber(to);

  if (!targetNumber) {
    return { ok: false, error: "Numéro de destinataire WhatsApp invalide." };
  }

  const payload = JSON.stringify({
    to: targetNumber,
    message,
  });

  return new Promise((resolve) => {
    // Send directly to the Gateway IP with Host header to bypass any Windows/DNS resolution limits
    const req = http.request(
      {
        host: GATEWAY_FALLBACK_IP,
        port: 80,
        path: "/api/v1/send",
        method: "POST",
        timeout: 15000,
        headers: {
          Host: DEFAULT_GATEWAY_HOST,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
      },
      (res) => {
        let rawBody = "";
        res.on("data", (chunk) => (rawBody += chunk));
        res.on("end", () => {
          try {
            const data = JSON.parse(rawBody);
            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300 && (data.success || data.messageId)) {
              resolve({ ok: true, messageId: data.messageId });
            } else {
              resolve({
                ok: false,
                error: data.error || data.message || `HTTP ${res.statusCode}: ${rawBody}`,
              });
            }
          } catch {
            resolve({
              ok: res.statusCode === 200,
              error: rawBody || `HTTP ${res.statusCode}`,
            });
          }
        });
      }
    );

    req.on("error", (err) => {
      console.error("[WhatsApp Gateway] Request error:", err);
      resolve({ ok: false, error: err.message });
    });

    req.on("timeout", () => {
      req.destroy();
      console.error("[WhatsApp Gateway] Request timeout");
      resolve({ ok: false, error: "WhatsApp Gateway connection timed out." });
    });

    req.write(payload);
    req.end();
  });
}

/**
 * Sends a real-time WhatsApp alert to the store owner for a new order.
 */
export async function sendWhatsAppOrderNotification(order: Order): Promise<{
  ok: boolean;
  messageId?: string;
  error?: string;
}> {
  const ownerNumber = OWNER_WHATSAPP_NUMBER; // "+212645443231"
  const message = formatOrderOwnerMessage(order);


  try {
    const result = await sendWhatsAppMessageDirect({
      to: ownerNumber,
      message,
    });

    if (result.ok) {
      console.log(`[WhatsApp Alert] New order #${order.orderNumber} sent to owner (${ownerNumber}) successfully.`);
    } else {
      console.warn(`[WhatsApp Alert] Could not send to owner (${ownerNumber}):`, result.error);
    }

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[WhatsApp Alert] Unexpected error:", msg);
    return { ok: false, error: msg };
  }
}
