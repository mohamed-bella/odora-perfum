"use server";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const perfumeRequestSchema = z.object({
  name: z.string().trim().min(2, "Veuillez indiquer votre nom complet (au moins 2 caractères)."),
  whatsapp: z
    .string()
    .trim()
    .min(8, "Veuillez entrer un numéro WhatsApp valide.")
    .regex(/^[+0-9\s-]{8,20}$/, "Format de téléphone invalide (ex: +212 600 000000)."),
  message: z
    .string()
    .trim()
    .min(3, "Veuillez décrire le parfum recherché (marque, nom, contenance)."),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Veuillez indiquer votre nom."),
  email: z.string().trim().email("Veuillez fournir une adresse e-mail valide."),
  whatsapp: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Veuillez indiquer un objet."),
  message: z.string().trim().min(10, "Veuillez rédiger un message d'au moins 10 caractères."),
});

export type PerfumeRequestInput = z.infer<typeof perfumeRequestSchema>;
export type ContactInput = z.infer<typeof contactSchema>;

export type ActionResponse = {
  ok: boolean;
  message: string;
  whatsappUrl?: string;
};

const ODORA_WHATSAPP_NUMBER = "212600000000"; // Official Odora Morocco WhatsApp

function ensureDataDir(): string {
  const dir = resolve(process.cwd(), "data");
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export async function submitPerfumeRequest(input: PerfumeRequestInput): Promise<ActionResponse> {
  const parsed = perfumeRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Informations de formulaire invalides.",
    };
  }

  const { name, whatsapp, message } = parsed.data;

  try {
    const dir = ensureDataDir();
    const filePath = resolve(dir, "perfume-requests.json");
    let current: Array<{
      id: string;
      name: string;
      whatsapp: string;
      message: string;
      createdAt: string;
    }> = [];

    if (existsSync(filePath)) {
      try {
        const raw = readFileSync(filePath, "utf-8");
        current = JSON.parse(raw);
        if (!Array.isArray(current)) current = [];
      } catch {
        current = [];
      }
    }

    const newEntry = {
      id: `req-${Date.now()}`,
      name,
      whatsapp,
      message,
      createdAt: new Date().toISOString(),
    };

    current.unshift(newEntry);
    writeFileSync(filePath, JSON.stringify(current, null, 2), "utf-8");

    // Build WhatsApp click-to-chat link
    const waText = encodeURIComponent(
      `*ODORA - Demande de Parfum Spécifique*\n` +
      `*Client:* ${name}\n` +
      `*WhatsApp:* ${whatsapp}\n` +
      `*Parfum recherché / Message:* ${message}\n\n` +
      `_Recherche de stock direct original au meilleur prix._`
    );
    const whatsappUrl = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${waText}`;

    return {
      ok: true,
      message: "Merci ! Votre demande de parfum a bien été enregistrée. Notre équipe vérifie la disponibilité en stock direct.",
      whatsappUrl,
    };
  } catch (err) {
    console.error("Failed to store perfume request", err);
    return {
      ok: false,
      message: "Nous n'avons pas pu enregistrer votre demande pour le moment. Veuillez nous contacter directement via WhatsApp.",
    };
  }
}

export async function submitContactMessage(input: ContactInput): Promise<ActionResponse> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Détails du message invalides.",
    };
  }

  const { name, email, whatsapp, subject, message } = parsed.data;

  try {
    const dir = ensureDataDir();
    const filePath = resolve(dir, "contact-messages.json");
    let current: Array<{
      id: string;
      name: string;
      email: string;
      whatsapp?: string;
      subject: string;
      message: string;
      createdAt: string;
    }> = [];

    if (existsSync(filePath)) {
      try {
        const raw = readFileSync(filePath, "utf-8");
        current = JSON.parse(raw);
        if (!Array.isArray(current)) current = [];
      } catch {
        current = [];
      }
    }

    const newEntry = {
      id: `msg-${Date.now()}`,
      name,
      email,
      whatsapp: whatsapp || undefined,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };

    current.unshift(newEntry);
    writeFileSync(filePath, JSON.stringify(current, null, 2), "utf-8");

    const waText = encodeURIComponent(
      `*ODORA - Demande de Renseignement*\n` +
      `*De:* ${name} (${email})\n` +
      (whatsapp ? `*Téléphone:* ${whatsapp}\n` : "") +
      `*Sujet:* ${subject}\n` +
      `*Message:* ${message}`
    );
    const whatsappUrl = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${waText}`;

    return {
      ok: true,
      message: "Votre message a été envoyé avec succès. Nous répondons généralement aux demandes à contact@parfumodora.com sous 24 heures.",
      whatsappUrl,
    };
  } catch (err) {
    console.error("Failed to store contact message", err);
    return {
      ok: false,
      message: "Impossible d'envoyer le message. Veuillez écrire directement à contact@parfumodora.com.",
    };
  }
}
