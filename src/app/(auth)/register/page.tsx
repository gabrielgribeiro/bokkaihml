"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BUSINESS_TYPES, BUSINESS_TYPE_ICONS } from "@/lib/constants";
import { User, Mail, Lock, AlertCircle, Building2, Eye, EyeOff, Check, X } from "lucide-react";
import { GoogleButton } from "@/components/ui/google-button";

interface PasswordCheck {
  label: string;
  ok: boolean;
}

function getPasswordChecks(password: string): PasswordCheck[] {
  return [
    { label: "Mínimo 8 caracteres", ok: password.length >= 8 },
    { label: "Letra maiúscula (A–Z)", ok: /[A-Z]/.test(password) },
    { label: "Letra minúscula (a–z)", ok: /[a-z]/.test(password) },
    { label: "Número (0–9)", ok: /[0-9]/.test(password) },
    { label: "Caractere especial (!@#$...)", ok: /[^A-Za-z0-9]/.test(password) },
  ];
}

function getStrength(checks: PasswordCheck[]): { score: number; label: string; color: string } {
  const count = checks.filter((c) => c.ok).length;
  if (count <= 2) return { score: 1, label: "Fraca", color: "bg-red-500" };
  if (count <= 3) return { score: 2, label: "Moderada", color: "bg-yellow-400" };
  return { score: 3, label: "Forte", color: "bg-green-500" };
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    businessType: "" as keyof typeof BUSINESS_TYPES | "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const checks = getPasswordChecks(form.password);
  const strength = getStrength(checks);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Informe seu nome completo.");
      return;
    }
    if (!form.email) {
      setError("Informe um e-mail válido.");
      return;
    }
    const allChecks = getPasswordChecks(form.password);
    if (!allChecks[0].ok) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (!allChecks.every((c) => c.ok)) {
      setError("A senha não atende todos os requisitos de segurança.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }
    if (!form.businessType) {
      setError("Selecione o tipo de negócio.");
      return;
    }

    setLoading(true);

    // Call server-side register route (handles signUp + signOut to avoid stale sessions)
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.email,
        password: form.password,
        name: form.name,
        business_type: form.businessType,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setLoading(false);
      if (data.error?.includes("already registered") || data.error?.includes("User already registered")) {
        setError("Este e-mail já está cadastrado. Faça login.");
      } else if (data.error?.includes("senha") || data.error?.includes("Password")) {
        setError(data.error);
      } else {
        setError(data.error || "Ocorreu um erro ao criar sua conta. Tente novamente.");
      }
      return;
    }

    const userId: string | undefined = data.user?.id;

    try {
      await fetch("/api/auth/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, userId }),
      });
    } catch {
      // proceed even if verification email fails
    }

    sessionStorage.setItem("verify_email", form.email);
    if (userId) sessionStorage.setItem("verify_user_id", userId);
    router.push("/verify");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
      <div className="text-center">
        <h2 className="font-heading text-2xl font-bold text-foreground">Crie sua conta</h2>
        <p className="mt-1.5 text-sm text-gray-500">
          Comece a receber agendamentos em minutos
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <GoogleButton mode="register" userType="professional" />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs text-gray-400">
          <span className="bg-white px-2">ou</span>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Nome */}
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Nome completo
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <User className="h-4 w-4" />
            </div>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Seu nome"
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>

        {/* E-mail */}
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
              value={form.email}
              onChange={handleChange}
              placeholder="seu@email.com"
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>

        {/* Senha */}
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Senha
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={form.password}
              onChange={handleChange}
              onFocus={() => setPasswordTouched(true)}
              placeholder="Crie uma senha segura"
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-10 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Strength bar */}
          {passwordTouched && form.password.length > 0 && (
            <div className="mt-1.5 space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3].map((seg) => (
                    <div
                      key={seg}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                        strength.score >= seg ? strength.color : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-xs font-medium ${
                  strength.score === 1 ? "text-red-500" :
                  strength.score === 2 ? "text-yellow-500" : "text-green-600"
                }`}>
                  {strength.label}
                </span>
              </div>
              <ul className="space-y-1">
                {checks.map((c) => (
                  <li key={c.label} className={`flex items-center gap-1.5 text-xs ${c.ok ? "text-green-600" : "text-gray-400"}`}>
                    {c.ok
                      ? <Check className="h-3 w-3 shrink-0" />
                      : <X className="h-3 w-3 shrink-0" />}
                    {c.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Confirmar senha */}
        <div className="flex flex-col gap-1">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
            Confirmar senha
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repita a senha"
              className={`h-10 w-full rounded-xl border bg-white pl-10 pr-10 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
                form.confirmPassword && form.confirmPassword !== form.password
                  ? "border-red-300"
                  : "border-gray-300"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.confirmPassword && form.confirmPassword !== form.password && (
            <p className="text-xs text-red-500 mt-0.5">As senhas não coincidem.</p>
          )}
        </div>

        {/* Tipo de negócio */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground">
            Tipo de negócio
          </label>
          <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(Object.entries(BUSINESS_TYPES) as [keyof typeof BUSINESS_TYPES, string][]).map(
              ([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, businessType: value }))}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-center transition-all focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                    form.businessType === value
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {(() => { const Icon = BUSINESS_TYPE_ICONS[value] ?? Building2; return <Icon className="h-5 w-5" />; })()}
                  <span className={`text-center text-xs font-medium leading-tight break-words ${
                    form.businessType === value ? "text-primary" : "text-gray-600"
                  }`}>
                    {label}
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-60 transition-all active:scale-[0.98]"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Criando conta...
            </>
          ) : (
            "Criar conta grátis"
          )}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-secondary hover:underline">
          Faça login
        </Link>
      </p>
    </div>
  );
}
