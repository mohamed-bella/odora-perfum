import type { Metadata } from "next";
import Link from "next/link";

import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = { title: "Connexion Administration · ODORA" };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#171611] px-5 py-12">
      <div className="w-full max-w-md bg-[#f3efe7] p-8 sm:p-11">
        <Link href="/" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789860230/odora-logo_rkadjy.png"
            alt="ODORA PARFUM"
            className="h-14 w-auto object-contain"
          />
        </Link>
        <p className="eyebrow mt-8">Accès réservé</p>
        <h1 className="display-title mt-3 text-5xl">Bienvenue.</h1>
        <p className="mt-3 text-sm leading-6 text-black/50">Connectez-vous pour gérer le catalogue, l'inventaire et les commandes.</p>
        <AdminLoginForm />
        <Link href="/" className="mt-7 block text-center text-[10px] uppercase tracking-[0.18em] text-black/40 hover:text-black">Retour à la boutique</Link>
      </div>
    </main>
  );
}
