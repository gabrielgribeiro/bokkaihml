"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AlertCircle, Mail } from "lucide-react";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    async function checkSession() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        if (user.app_metadata?.custom_email_verified) {
          router.push("/dashboard/onboarding");
          return;
        }
        setEmail(user.email ?? "");
        setUserId(user.id);
        return;
      }

      // No session (e.g. signUp with email confirmation enabled) — use stored data
      const storedEmail = sessionStorage.getItem("verify_email");
      const storedUserId = sessionStorage.getItem("verify_user_id");
      if (storedEmail) {
        setEmail(storedEmail);
      } else {
        router.push("/register");
      }
      if (storedUserId) setUserId(storedUserId);
    }
    checkSession();
  }, [router]);

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const digit = value.slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);

    if (digit && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits entered
    if (digit && index === 5 && newCode.every((d) => d)) {
      handleVerify(newCode.join(""));
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      const newCode = pasted.split("");
      setCode(newCode);
      inputsRef.current[5]?.focus();
      handleVerify(pasted);
    }
  }

  async function handleVerify(codeStr?: string) {
    const fullCode = codeStr ?? code.join("");
    if (fullCode.length !== 6) {
      setError("Digite o código completo de 6 dígitos.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: fullCode, email, userId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Código inválido.");
        setLoading(false);
        return;
      }

      // Clear stored data and send to login with verified flag
      sessionStorage.removeItem("verify_email");
      sessionStorage.removeItem("verify_user_id");
      router.push("/login?verified=true");
    } catch {
      setError("Erro ao verificar. Tente novamente.");
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setResent(false);
    setError("");

    try {
      const res = await fetch("/api/auth/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, userId }),
      });
      if (res.ok) {
        setResent(true);
        setCode(["", "", "", "", "", ""]);
        inputsRef.current[0]?.focus();
      } else {
        const data = await res.json();
        setError(data.error || "Erro ao reenviar código.");
      }
    } catch {
      setError("Erro ao reenviar código.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Mail className="h-7 w-7" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Verifique seu e-mail
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Enviamos um código de 6 dígitos para{" "}
          {email ? (
            <strong className="text-foreground">{email}</strong>
          ) : (
            "seu e-mail"
          )}
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {resent && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 text-center">
          Novo código enviado com sucesso!
        </div>
      )}

      <div className="flex justify-center gap-2" onPaste={handlePaste}>
        {code.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { inputsRef.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className="h-14 w-12 rounded-xl border-2 border-gray-200 text-center text-2xl font-bold text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            disabled={loading}
          />
        ))}
      </div>

      <button
        onClick={() => handleVerify()}
        disabled={loading || code.some((d) => !d)}
        className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? "Verificando..." : "Verificar"}
      </button>

      <div className="text-center">
        <p className="text-sm text-gray-500">
          Não recebeu o código?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="font-medium text-primary hover:underline disabled:opacity-50"
          >
            {resending ? "Reenviando..." : "Reenviar código"}
          </button>
        </p>
      </div>
    </div>
  );
}
