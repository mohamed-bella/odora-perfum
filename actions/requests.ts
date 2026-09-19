"use server";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const perfumeRequestSchema = z.object({
  name: z.string().trim().min(2, "Please provide your full name (at least 2 characters)."),
  whatsapp: z
    .string()
    .trim()
    .min(8, "Please enter a valid WhatsApp phone number.")
    .regex(/^[+0-9\s-]{8,20}$/, "Invalid phone format (e.g. +212 600 000000)."),
  message: z
    .string()
    .trim()
    .min(3, "Please describe the perfume you are looking for (brand, name, size)."),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please provide your name."),
  email: z.string().trim().email("Please provide a valid email address."),
  whatsapp: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Please enter a subject."),
  message: z.string().trim().min(10, "Please enter a message (at least 10 characters)."),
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
      message: parsed.error.issues[0]?.message ?? "Invalid form information.",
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
      `*ODORA - Perfume Request*\n` +
      `*Client:* ${name}\n` +
      `*WhatsApp:* ${whatsapp}\n` +
      `*Requested Perfume / Message:* ${message}\n\n` +
      `_Looking for original direct stock with best price._`
    );
    const whatsappUrl = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${waText}`;

    return {
      ok: true,
      message: "Thank you! Your fragrance request has been recorded. Our team will verify direct stock availability.",
      whatsappUrl,
    };
  } catch (err) {
    console.error("Failed to store perfume request", err);
    return {
      ok: false,
      message: "We could not save your request at this moment. Please try contacting us via WhatsApp.",
    };
  }
}

export async function submitContactMessage(input: ContactInput): Promise<ActionResponse> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid message details.",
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
      `*ODORA - Customer Inquiry*\n` +
      `*From:* ${name} (${email})\n` +
      (whatsapp ? `*Phone:* ${whatsapp}\n` : "") +
      `*Subject:* ${subject}\n` +
      `*Message:* ${message}`
    );
    const whatsappUrl = `https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${waText}`;

    return {
      ok: true,
      message: "Your message has been sent. We typically reply to contact@parfumodora.com inquiries within 24 hours.",
      whatsappUrl,
    };
  } catch (err) {
    console.error("Failed to store contact message", err);
    return {
      ok: false,
      message: "Could not send message. Please email contact@parfumodora.com directly.",
    };
  }
}
