"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Mail, AlertCircle, CheckCircle } from "lucide-react";

export default function ClientForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Informe seu e-mail.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/client/reset-password`,
        }
      );

      if (resetError) {
        setError("Ocorreu um erro. Tente novamente mais tarde.");
        return;
      }

      setSent(true);
    } catch {
      setError("Ocorreu um erro. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-white p-8 shadow-2xl text-center">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10">
            <CheckCircle className="h-8 w-8 text-secondary" />
          </div>
        </div>
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            E-mail enviado!
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Se este e-mail estiver cadastrado, você receberá um link para
            redefinir sua senha.
          </p>
        </div>
        <Link
          href="/client/login"
          className="inline-block text-sm font-medium text-secondary hover:underline"
        >
          ← Voltar ao login
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-white p-8 shadow-2xl">
      <div className="text-center">
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Recuperar senha
        </h2>
        <p className="mt-1.5 text-sm text-gray-500">
          Informe seu e-mail para receber o link de redefinição
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            E-mail
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Mail className="h-4 w-4" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-white hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 disabled:opacity-60 transition-all active:scale-[0.98]"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Enviando...
            </>
          ) : (
            "Enviar link de redefinição"
          )}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500">
        Lembrou a senha?{" "}
        <Link
          href="/client/login"
          className="font-medium text-secondary hover:underline"
        >
          Voltar ao login
        </Link>
      </p>
    </div>
  );
}
