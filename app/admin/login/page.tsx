import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";

import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = { title: "Connexion Administration · ODORA" };

export default function AdminLoginPage() {
  return (
    <main className="admin-login-page">
      <div className="admin-login-layout">
        <section className="admin-login-brand d-none d-lg-flex" aria-label="ODORA Administration">
          <div className="position-relative" style={{ zIndex: 1 }}>
            <Link href="/" className="text-white text-decoration-none d-inline-flex align-items-center gap-3">
              <span className="admin-brand-mark" aria-hidden="true">O</span>
              <span className="fs-4 fw-bold">ODORA</span>
            </Link>
          </div>
          <div className="position-relative" style={{ zIndex: 1 }}>
            <span className="badge rounded-pill text-bg-danger mb-4 px-3 py-2">ESPACE ADMINISTRATEUR</span>
            <h1 className="display-5 fw-bold lh-sm mb-4">Votre boutique,<br />en un seul endroit.</h1>
            <p className="fs-6 text-white-50 mb-4" style={{ maxWidth: 410 }}>
              Suivez les commandes, gérez les parfums et gardez le contact avec vos clients dans un espace clair et rapide.
            </p>
            <div className="d-flex align-items-center gap-2 small text-white-50"><ShieldCheck size={18} /> Accès réservé à l&apos;équipe ODORA</div>
          </div>
          <span className="position-relative small text-white-50" style={{ zIndex: 1 }}>ODORA Parfum · Administration</span>
        </section>

        <section className="admin-login-panel">
          <div className="admin-login-card">
            <div className="admin-stat-icon mb-4"><LockKeyhole size={23} aria-hidden="true" /></div>
            <p className="text-uppercase fw-bold mb-2" style={{ color: "#8b1e24", fontSize: 11, letterSpacing: "0.14em" }}>Connexion sécurisée</p>
            <h2 className="h2 fw-bold mb-2">Bienvenue sur ODORA</h2>
            <p className="admin-muted small mb-4">Entrez vos identifiants pour accéder au tableau de bord.</p>
            <AdminLoginForm />
            <div className="border-top mt-4 pt-4 text-center">
              <Link href="/" className="small text-decoration-none d-inline-flex align-items-center gap-2" style={{ color: "#8b1e24" }}>
                <ArrowLeft size={15} aria-hidden="true" /> Retour à la boutique
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
