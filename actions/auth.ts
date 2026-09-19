"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createSessionToken, SESSION_COOKIE } from "@/lib/auth/token";

export type LoginState = { error?: string };

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: "Veuillez entrer une adresse e-mail et un mot de passe valides." };

  const validEmail = process.env.ADMIN_EMAIL ?? "";
  const validPassword = process.env.ADMIN_PASSWORD ?? "";
  const isValid =
    safeEqual(parsed.data.email.toLowerCase(), validEmail.toLowerCase()) &&
    safeEqual(parsed.data.password, validPassword);

  if (!isValid) return { error: "L'adresse e-mail ou le mot de passe est incorrect." };

  const token = await createSessionToken(parsed.data.email);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  redirect("/admin/dashboard");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/admin/login");
}
