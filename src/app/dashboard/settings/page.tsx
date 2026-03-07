"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Mail, ShieldAlert } from "lucide-react";
import AdminGuard from "@/components/ui/admin-guard";

export default function SettingsPage() {
  const router = useRouter();
  const [step, setStep] = useState<"idle" | "sending" | "verify" | "deleting">(
    "idle"
  );
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  async function handleSendCode() {
    setError("");
    setStep("sending");
    try {
      const res = await fetch("/api/settings/delete-store", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Erro ao enviar código.");
        setStep("idle");
        return;
      }
      setStep("verify");
    } catch {
      setError("Erro ao enviar código.");
      setStep("idle");
    }
  }

  async function handleConfirmDelete(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStep("deleting");
    try {
      const res = await fetch("/api/settings/delete-store/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Erro ao excluir loja.");
        setStep("verify");
        return;
      }
      // Redirect to home after deletion
      router.push("/");
    } catch {
      setError("Erro ao excluir. Tente novamente.");
      setStep("verify");
    }
  }

  return (
    <AdminGuard>
      <div className="p-6 md:p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Configurações
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie as configurações do seu negócio.
          </p>
        </div>

        {/* Delete Store Section */}
        <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100">
              <ShieldAlert className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Excluir loja
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Ao excluir a loja, todos os dados associados serão removidos
                permanentemente: serviços, agendamentos, disponibilidade, equipe
                e contas dos membros. Os logins dos clientes (consumidores) não
                serão afetados.
              </p>
            </div>
          </div>

          {step === "idle" && (
            <div>
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 mb-4">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">
                  Esta ação é <strong>irreversível</strong>. Um código de
                  verificação será enviado para o seu e-mail.
                </p>
              </div>
              <button
                onClick={handleSendCode}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
              >
                <Mail className="h-4 w-4" />
                Solicitar exclusão
              </button>
            </div>
          )}

          {step === "sending" && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Enviando código de verificação…
            </div>
          )}

          {step === "verify" && (
            <form onSubmit={handleConfirmDelete} className="space-y-4">
              <p className="text-sm text-gray-600">
                Um código de 6 dígitos foi enviado para o seu e-mail. Digite-o
                abaixo para confirmar a exclusão.
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="h-12 w-full max-w-[200px] rounded-xl border border-gray-300 px-4 text-center text-lg font-mono tracking-widest focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={code.length !== 6}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                >
                  Confirmar exclusão
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep("idle");
                    setCode("");
                    setError("");
                  }}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {step === "deleting" && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              Excluindo loja e todos os dados…
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </AdminGuard>
  );
}
