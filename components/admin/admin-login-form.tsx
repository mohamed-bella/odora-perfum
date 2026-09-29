"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LockKeyhole, LogIn, Mail } from "lucide-react";

import { loginAction, type LoginState } from "@/actions/auth";

const initialState: LoginState = {};

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="mt-4">
      <div className="mb-4">
        <label className="form-label" htmlFor="admin-email">Adresse e-mail</label>
        <div className="input-group">
          <span className="input-group-text"><Mail size={18} aria-hidden="true" /></span>
          <input id="admin-email" name="email" type="email" autoComplete="username" required autoFocus className="form-control" placeholder="vous@odora.ma" />
        </div>
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="admin-password">Mot de passe</label>
        <div className="input-group">
          <span className="input-group-text"><LockKeyhole size={18} aria-hidden="true" /></span>
          <input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className="form-control" placeholder="Votre mot de passe" />
          <button type="button" className="admin-password-toggle px-3 rounded-end" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={showPassword}>
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {state.error && <div role="alert" className="alert alert-danger py-2 small mt-4 mb-3">{state.error}</div>}
      <button type="submit" disabled={pending} className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold py-3 mt-4">
        {pending ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
        {pending ? "Connexion en cours…" : "Se connecter"}
      </button>
    </form>
  );
}
