import https from "node:https";
import dns from "node:dns";
import type { Order } from "@/lib/db/orders";
import { getActiveReceiverEmails } from "@/lib/db/notifications";
import { formatMoney } from "@/lib/format";

// Cloudflare Anycast IPs for api.resend.com to bypass local Windows UDP port 53 DNS timeouts
const RESEND_FALLBACK_IPS = ["104.20.29.242", "172.66.165.132"];

const httpsAgent = new https.Agent({
  keepAlive: true,
  lookup: (hostname, options, callback) => {
    let cb = callback;
    let opts = options;
    if (typeof options === "function") {
      cb = options as typeof callback;
      opts = {};
    }

    if (hostname === "api.resend.com") {
      if (opts && (opts as { all?: boolean }).all) {
        return cb(
          null,
          RESEND_FALLBACK_IPS.map((addr) => ({ address: addr, family: 4 })) as unknown as string & dns.LookupAddress[]
        );
      }
      return cb(null, RESEND_FALLBACK_IPS[0], 4);
    }

    return dns.lookup(hostname, opts as dns.LookupOptions, cb);
  },
});

function getApiKey(): string | null {
  return process.env.RESEND_API_KEY?.trim() || null;
}

function getSenderEmail(): string {
  return process.env.RESEND_FROM?.trim() || "ODORA <contact@parfumodora.com>";
}

/**
 * Direct HTTPS request to Resend API using custom high-reliability DNS agent.
 */
async function sendResendEmailDirect(payload: {
  from: string;
  to: string | string[];
  subject: string;
  html: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured in environment variables." };
  }

  const postData = JSON.stringify(payload);

  return new Promise((resolve) => {
    const req = https.request(
      "https://api.resend.com/emails",
      {
        method: "POST",
        agent: httpsAgent,
        timeout: 12000,
        headers: {
          Host: "api.resend.com",
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData),
        },
      },
      (res) => {
        let rawBody = "";
        res.on("data", (chunk) => (rawBody += chunk));
        res.on("end", () => {
          try {
            const data = JSON.parse(rawBody);
            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
              resolve({ ok: true, id: data.id });
            } else {
              const msg = data.message || data.error?.message || `HTTP ${res.statusCode} from Resend`;
              resolve({ ok: false, error: msg });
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
      console.error("Resend HTTPS Request Error:", err);
      resolve({ ok: false, error: err.message });
    });

    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, error: "Connection to api.resend.com timed out." });
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Generates modern HTML email template for new order notifications to owners.
 */
function renderOrderEmailHtml(order: Order): string {
  const whatsappDigits = order.phone.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Bonjour ${order.customerName}, c'est ODORA. Nous avons bien reçu votre commande #${order.orderNumber}. Nous préparons vos parfums issus de nos stocks directs pour la livraison.`
  )}`;

  const itemsRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #f0ede6;">
          <strong style="color: #111111; font-size: 14px;">${item.name}</strong>
          ${item.size ? `<br><span style="color: #777777; font-size: 12px;">${item.size}</span>` : ""}
        </td>
        <td style="padding: 12px 8px; border-bottom: 1px solid #f0ede6; text-align: center; color: #444444; font-size: 13px;">
          x${item.quantity}
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #f0ede6; text-align: right; color: #111111; font-weight: 600; font-size: 14px;">
          ${formatMoney(item.price * item.quantity)}
        </td>
      </tr>
    `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Nouvelle commande ${order.orderNumber}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f5f0; margin: 0; padding: 24px; color: #1a1a1a;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #eae5db;">
    
    <!-- Brand Header -->
    <div style="background-color: #0d0d0d; padding: 28px 24px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 26px; letter-spacing: 0.25em; text-transform: uppercase; font-weight: 800;">ODORA</h1>
      <p style="color: #c5a870; margin: 6px 0 0 0; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase;">Parfums Originaux · Stock Direct</p>
    </div>

    <!-- Alert Banner -->
    <div style="background-color: #e6f4ea; border-bottom: 1px solid #ceead6; padding: 14px 24px; text-align: center;">
      <span style="color: #137333; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em;">
        🎉 Nouvelle Commande Reçue · ${order.orderNumber}
      </span>
    </div>

    <!-- Main Content -->
    <div style="padding: 28px 24px;">

      <!-- Customer Summary -->
      <div style="background-color: #faf8f5; border: 1px solid #ebe5dc; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 12px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #8d7448; font-weight: 700;">Coordonnées du client</h3>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 4px 0; color: #666666; width: 110px;">Nom :</td>
            <td style="padding: 4px 0; font-weight: 600; color: #111111;">${order.customerName}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #666666;">Téléphone / WhatsApp :</td>
            <td style="padding: 4px 0; font-weight: 600; color: #111111;">
              <a href="${whatsappUrl}" target="_blank" style="color: #059669; text-decoration: none; font-weight: 700;">
                ${order.phone} 💬 (Contacter sur WhatsApp)
              </a>
            </td>
          </tr>
          ${
            order.email
              ? `<tr><td style="padding: 4px 0; color: #666666;">E-mail :</td><td style="padding: 4px 0; color: #111111;">${order.email}</td></tr>`
              : ""
          }
          <tr>
            <td style="padding: 4px 0; color: #666666;">Ville :</td>
            <td style="padding: 4px 0; font-weight: 600; color: #111111;">${order.city}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #666666;">Adresse :</td>
            <td style="padding: 4px 0; color: #111111;">${order.address}</td>
          </tr>
          ${
            order.notes
              ? `<tr><td style="padding: 4px 0; color: #666666;">Remarques :</td><td style="padding: 4px 0; color: #b45309; font-style: italic;">"${order.notes}"</td></tr>`
              : ""
          }
          <tr>
            <td style="padding: 4px 0; color: #666666;">Paiement :</td>
            <td style="padding: 4px 0; color: #111111; font-weight: 600;">Paiement à la livraison (Cash on Delivery)</td>
          </tr>
        </table>
      </div>

      <!-- Action Buttons -->
      <div style="margin-bottom: 24px; text-align: center;">
        <a href="${whatsappUrl}" target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 30px; font-weight: 700; font-size: 13px; letter-spacing: 0.05em; text-transform: uppercase;">
          Confirmer la commande sur WhatsApp →
        </a>
      </div>

      <!-- Items List -->
      <h3 style="margin: 0 0 12px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #8d7448; font-weight: 700;">Parfums commandés</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="border-bottom: 2px solid #e0dbce; text-align: left;">
            <th style="padding: 8px 0; font-size: 11px; text-transform: uppercase; color: #888888; letter-spacing: 0.1em;">Parfum</th>
            <th style="padding: 8px 8px; font-size: 11px; text-transform: uppercase; color: #888888; letter-spacing: 0.1em; text-align: center;">Qté</th>
            <th style="padding: 8px 0; font-size: 11px; text-transform: uppercase; color: #888888; letter-spacing: 0.1em; text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <!-- Order Total -->
      <div style="border-top: 2px solid #111111; padding-top: 14px; margin-top: 10px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="font-size: 13px; color: #666666;">Livraison :</td>
            <td style="font-size: 13px; text-align: right; color: #059669; font-weight: 600;">Offerte (Stock Direct)</td>
          </tr>
          <tr>
            <td style="font-size: 16px; font-weight: 800; color: #111111; padding-top: 8px;">Total Général :</td>
            <td style="font-size: 18px; font-weight: 800; text-align: right; color: #d71920; padding-top: 8px;">${formatMoney(
              order.total
            )}</td>
          </tr>
        </table>
      </div>

    </div>

    <!-- Footer -->
    <div style="background-color: #faf8f5; border-top: 1px solid #ebe5dc; padding: 20px; text-align: center;">
      <p style="margin: 0; font-size: 11px; color: #888888;">
        Notification Administration ODORA Maroc · Envoi direct en temps réel via Resend
      </p>
      <p style="margin: 4px 0 0 0; font-size: 10px; color: #aaaaaa;">
        Expéditeur : ${getSenderEmail()}
      </p>
    </div>

  </div>
</body>
</html>
  `;
}

/**
 * Sends order notification email to all active notification receivers.
 */
export async function sendOrderNotificationEmail(order: Order): Promise<{
  success: boolean;
  sentCount: number;
  errors: string[];
}> {
  const receiverEmails = getActiveReceiverEmails();

  if (receiverEmails.length === 0) {
    console.warn("No active notification receivers found in admin settings.");
    return { success: false, sentCount: 0, errors: ["No active notification receiver emails."] };
  }

  const from = getSenderEmail();
  const subject = `🚨 [ODORA] Nouvelle commande #${order.orderNumber} - ${order.customerName} (${formatMoney(
    order.total
  )})`;
  const html = renderOrderEmailHtml(order);

  let sentCount = 0;
  const errors: string[] = [];

  const deliverableEmails = receiverEmails.filter(
    (e) => e && e.includes("@") && !e.endsWith(".local")
  );

  for (const email of deliverableEmails) {
    try {
      const res = await sendResendEmailDirect({
        from,
        to: email,
        subject,
        html,
      });

      if (res.ok) {
        sentCount++;
      } else {
        errors.push(`${email}: ${res.error}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${email}: ${msg}`);
    }
  }

  return {
    success: sentCount > 0,
    sentCount,
    errors,
  };
}

/**
 * Sends a test email to verify Resend credentials and receiver setup.
 */
export async function sendTestNotificationEmail(toEmail: string): Promise<{
  success: boolean;
  message: string;
}> {
  const cleanEmail = toEmail.trim().toLowerCase();
  if (cleanEmail.endsWith(".local")) {
    return {
      success: false,
      message: "Impossible d'envoyer vers un domaine '.local'. Veuillez renseigner une adresse réelle.",
    };
  }

  const from = getSenderEmail();
  const res = await sendResendEmailDirect({
    from,
    to: cleanEmail,
    subject: "🧪 [ODORA] Test de notification Resend - Domaine Vérifié",
    html: `
      <div style="font-family: sans-serif; padding: 24px; background-color: #faf8f5; color: #111;">
        <div style="max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 24px; border: 1px solid #eae5db;">
          <h1 style="color: #0d0d0d; font-size: 22px; margin: 0 0 12px 0;">Notifications ODORA Actives ✅</h1>
          <p style="font-size: 14px; color: #444; line-height: 1.5;">
            Félicitations ! L'adresse e-mail de votre domaine vérifié (<strong>${from}</strong>) est bien connectée et opérationnelle avec Resend.
          </p>
          <div style="background: #e6f4ea; border-radius: 6px; padding: 12px; margin: 16px 0; font-size: 12px; color: #137333;">
            <strong>Expéditeur :</strong> ${from}<br>
            <strong>Destinataire :</strong> ${cleanEmail}<br>
            <strong>Envoyé le :</strong> ${new Date().toLocaleString("fr-FR", { timeZone: "Africa/Casablanca" })} (Heure du Maroc)
          </div>
          <p style="font-size: 12px; color: #888; margin-top: 20px;">
            ODORA Parfums · Service d'alerte automatisée des commandes
          </p>
        </div>
      </div>
    `,
  });

  if (!res.ok) {
    return { success: false, message: res.error || "Échec de l'envoi de l'e-mail de test." };
  }

  return { success: true, message: `E-mail de test envoyé avec succès à ${cleanEmail} depuis ${from} !` };
}
