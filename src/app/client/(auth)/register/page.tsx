"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { User, Mail, Lock, Phone, AlertCircle, Calendar, Users, Eye, EyeOff, Check, X } from "lucide-react";
import { GoogleButton } from "@/components/ui/google-button";
import { DateInputBR } from "@/components/ui/date-input-br";

interface PasswordCheck {
  label: string;
  ok: boolean;
}

function getPasswordChecks(password: string): PasswordCheck[] {
  return [
    { label: "Mínimo 6 caracteres", ok: password.length >= 6 },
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

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function ClientRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    birth_date: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const checks = getPasswordChecks(form.password);
  const strength = getStrength(checks);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    if (name === "phone") {
      setForm((prev) => ({ ...prev, phone: formatPhone(value) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("O nome deve ter pelo menos 2 caracteres.");
      return;
    }
    if (!form.email) {
      setError("Informe um e-mail válido.");
      return;
    }
    if (form.phone) {
      const digits = form.phone.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 11) {
        setError("Informe um telefone válido com DDD (10 ou 11 dígitos).");
        return;
      }
    }
    const allChecks = getPasswordChecks(form.password);
    if (!allChecks[0].ok) {
      setError("A senha deve ter pelo menos 6 caracteres.");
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

    setLoading(true);

    try {
      const res = await fetch("/api/client/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone ? form.phone.replace(/\D/g, "") : undefined,
          gender: form.gender || undefined,
          birth_date: form.birth_date || undefined,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Ocorreu um erro ao criar sua conta. Tente novamente.");
        return;
      }

      router.push("/client/dashboard");
      router.refresh();
    } catch {
      setError("Ocorreu um erro ao criar sua conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-white p-8 shadow-2xl">
      <div className="text-center">
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Crie sua conta
        </h2>
        <p className="mt-1.5 text-sm text-gray-500">
          Agende seus serviços favoritos com facilidade
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <GoogleButton mode="register" userType="client" />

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
            Nome completo <span className="text-red-400">*</span>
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
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
            />
          </div>
        </div>

        {/* E-mail */}
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            E-mail <span className="text-red-400">*</span>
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
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
            />
          </div>
        </div>

        {/* Telefone */}
        <div className="flex flex-col gap-1">
          <label htmlFor="phone" className="text-sm font-medium text-foreground">
            Telefone{" "}
            <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Phone className="h-4 w-4" />
            </div>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="(11) 99999-9999"
              maxLength={16}
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
            />
          </div>
          <p className="text-xs text-gray-400">Celular ou telefone fixo com DDD</p>
        </div>

        {/* Gênero + Nascimento */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="gender" className="text-sm font-medium text-foreground">
              Gênero
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Users className="h-4 w-4" />
              </div>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
                className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary appearance-none"
              >
                <option value="">Selecione</option>
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
                <option value="other">Outro</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="birth_date" className="text-sm font-medium text-foreground">
              Nascimento
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Calendar className="h-4 w-4" />
              </div>
              <DateInputBR
                value={form.birth_date}
                onChange={(iso) => setForm((prev) => ({ ...prev, birth_date: iso }))}
                max={new Date().toISOString().split("T")[0]}
                className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
              />
            </div>
          </div>
        </div>

        {/* Senha */}
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Senha <span className="text-red-400">*</span>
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
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-10 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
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
            Confirmar senha <span className="text-red-400">*</span>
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
              className={`h-10 w-full rounded-xl border bg-white pl-10 pr-10 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary ${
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

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-white hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 disabled:opacity-60 transition-all active:scale-[0.98]"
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
            "Criar conta"
          )}
        </button>
      </form>

      <div className="space-y-3 text-center text-sm">
        <p className="text-gray-500">
          Já tem conta?{" "}
          <Link href="/client/login" className="font-medium text-secondary hover:underline">
            Faça login
          </Link>
        </p>
        <p className="text-gray-400 text-xs">
          É profissional?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Cadastre-se aqui
          </Link>
        </p>
      </div>
    </div>
  );
}
