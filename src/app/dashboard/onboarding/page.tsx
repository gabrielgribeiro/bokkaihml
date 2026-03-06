"use client";

import { useRouter } from "next/navigation";
import { useState, useCallback, useRef } from "react";
import { SLOT_INTERVALS } from "@/lib/constants";

interface ServiceDraft {
  name: string;
  duration_minutes: number;
  price_brl: string;
}

const INITIAL_SERVICE: ServiceDraft = {
  name: "",
  duration_minutes: 30,
  price_brl: "",
};

const CANCELLATION_SUGGESTIONS = [
  { label: "30 minutos", value: 30 },
  { label: "1 hora", value: 60 },
  { label: "2 horas", value: 120 },
  { label: "24 horas", value: 1440 },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

type Step = 1 | 2 | 3;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1 — Business data
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugChecking, setSlugChecking] = useState(false);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // Step 2 — Scheduling
  const [slotInterval, setSlotInterval] = useState<15 | 30 | 45 | 60>(30);
  const [cancellationMinutes, setCancellationMinutes] = useState(60);

  // Step 3 — Services
  const [services, setServices] = useState<ServiceDraft[]>([{ ...INITIAL_SERVICE }]);

  const slugDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Slug checking with debounce
  const checkSlug = useCallback(async (value: string) => {
    if (!value) {
      setSlugAvailable(null);
      return;
    }
    setSlugChecking(true);
    try {
      const res = await fetch(
        `/api/professionals/check-slug?slug=${encodeURIComponent(value)}`
      );
      const data = await res.json();
      setSlugAvailable(data.available);
    } catch {
      setSlugAvailable(null);
    } finally {
      setSlugChecking(false);
    }
  }, []);

  function handleBusinessNameChange(value: string) {
    setBusinessName(value);
    if (!slugManuallyEdited) {
      const newSlug = slugify(value);
      setSlug(newSlug);
      setSlugAvailable(null);
    }
  }

  function handleSlugChange(value: string) {
    const cleaned = slugify(value);
    setSlug(cleaned);
    setSlugManuallyEdited(true);
    setSlugAvailable(null);
    if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current);
    slugDebounceRef.current = setTimeout(() => {
      checkSlug(cleaned);
    }, 600);
  }

  function handleSlugBlur() {
    if (slug) checkSlug(slug);
  }

  // Service helpers
  function updateService(index: number, field: keyof ServiceDraft, value: string | number) {
    setServices((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  }

  function addService() {
    setServices((prev) => [...prev, { ...INITIAL_SERVICE }]);
  }

  function removeService(index: number) {
    setServices((prev) => prev.filter((_, i) => i !== index));
  }

  // Step validations
  function validateStep1(): string {
    if (!businessName.trim()) return "Informe o nome do negócio.";
    if (!slug) return "Defina um slug para o seu negócio.";
    if (slugAvailable === false) return "Este slug já está em uso. Escolha outro.";
    return "";
  }

  function validateStep2(): string {
    if (cancellationMinutes < 0) return "A política de cancelamento deve ser um valor positivo.";
    return "";
  }

  function validateStep3(): string {
    for (const svc of services) {
      if (!svc.name.trim()) return "Informe o nome do serviço.";
      if (svc.duration_minutes <= 0) return "A duração do serviço deve ser maior que zero.";
      const price = parseFloat(svc.price_brl.replace(",", "."));
      if (isNaN(price) || price < 0) return "Informe um preço válido para o serviço.";
    }
    return "";
  }

  function goNext() {
    setError("");
    if (step === 1) {
      const err = validateStep1();
      if (err) { setError(err); return; }
      setStep(2);
    } else if (step === 2) {
      const err = validateStep2();
      if (err) { setError(err); return; }
      setStep(3);
    }
  }

  function goBack() {
    setError("");
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  }

  async function handleFinish(skipServices = false) {
    if (!skipServices) {
      const err = validateStep3();
      if (err) { setError(err); return; }
    }

    setLoading(true);
    setError("");

    try {
      // Create professional
      const profRes = await fetch("/api/professionals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          slug,
          description: description || null,
          address: address || null,
          phone: phone || null,
          slot_interval_minutes: slotInterval,
          cancellation_policy_minutes: cancellationMinutes,
        }),
      });

      if (!profRes.ok) {
        const data = await profRes.json();
        setError(data.error || "Erro ao salvar os dados do negócio.");
        setLoading(false);
        return;
      }

      // Create services if not skipped
      if (!skipServices && services.length > 0) {
        for (let i = 0; i < services.length; i++) {
          const svc = services[i];
          if (!svc.name.trim()) continue;
          const priceCents = Math.round(
            parseFloat(svc.price_brl.replace(",", ".") || "0") * 100
          );
          const svcRes = await fetch("/api/services", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: svc.name,
              duration_minutes: svc.duration_minutes,
              price_cents: priceCents,
              sort_order: i,
            }),
          });
          if (!svcRes.ok) {
            const data = await svcRes.json();
            setError(data.error || "Erro ao salvar o serviço.");
            setLoading(false);
            return;
          }
        }
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Ocorreu um erro inesperado. Tente novamente.");
      setLoading(false);
    }
  }

  const stepLabels = ["Dados do Negócio", "Agendamento", "Primeiro Serviço"];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary">Configurar meu negócio</h1>
          <p className="mt-2 text-sm text-gray-500">
            Leva menos de 2 minutos para começar
          </p>
        </div>

        {/* Stepper */}
        <div className="mb-8 flex items-center gap-2">
          {stepLabels.map((label, i) => {
            const s = (i + 1) as Step;
            const isActive = s === step;
            const isDone = s < step;
            return (
              <div key={s} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-secondary text-white"
                      : isDone
                      ? "bg-primary text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {isDone ? "✓" : s}
                </div>
                <span
                  className={`text-xs text-center ${
                    isActive ? "font-medium text-secondary" : "text-gray-400"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="mb-6 h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Steps */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">Dados do Negócio</h2>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Nome do negócio <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => handleBusinessNameChange(e.target.value)}
                  placeholder="Ex: Barbearia do João"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  URL personalizada (slug) <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 flex rounded-md border border-gray-300 overflow-hidden focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary">
                  <span className="inline-flex items-center bg-gray-50 px-3 text-xs text-gray-500 border-r border-gray-300">
                    bokkai.com/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    onBlur={handleSlugBlur}
                    placeholder="meu-negocio"
                    className="flex-1 px-3 py-2 text-sm outline-none"
                  />
                </div>
                {slugChecking && (
                  <p className="mt-1 text-xs text-gray-400">Verificando disponibilidade...</p>
                )}
                {!slugChecking && slugAvailable === true && slug && (
                  <p className="mt-1 text-xs text-green-600">✓ Slug disponível</p>
                )}
                {!slugChecking && slugAvailable === false && (
                  <p className="mt-1 text-xs text-red-600">✗ Este slug já está em uso</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Descrição <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Descreva seu negócio em poucas palavras..."
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Endereço <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, número, bairro, cidade"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Telefone / WhatsApp <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-foreground">Configurações de Agendamento</h2>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Intervalo entre horários
                </label>
                <select
                  value={slotInterval}
                  onChange={(e) => setSlotInterval(Number(e.target.value) as 15 | 30 | 45 | 60)}
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                >
                  {SLOT_INTERVALS.map((v) => (
                    <option key={v} value={v}>
                      {v} minutos
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-400">
                  Tempo entre cada horário disponível para agendamento.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Cancelamento mínimo (minutos de antecedência)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cancellationMinutes}
                  onChange={(e) => setCancellationMinutes(Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {CANCELLATION_SUGGESTIONS.map(({ label, value }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCancellationMinutes(value)}
                      className={`rounded-md border px-3 py-1 text-xs transition-colors ${
                        cancellationMinutes === value
                          ? "border-secondary bg-secondary text-white"
                          : "border-gray-300 text-gray-600 hover:border-secondary hover:text-secondary"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  Tempo mínimo de antecedência para cancelar um agendamento.
                </p>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">Primeiro Serviço</h2>
              <p className="text-sm text-gray-500">
                Adicione pelo menos um serviço que você oferece.
              </p>

              {services.map((svc, i) => (
                <div key={i} className="rounded-lg border border-gray-200 p-4 space-y-3">
                  {services.length > 1 && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-gray-500">Serviço {i + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeService(i)}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Remover
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-foreground">
                      Nome do serviço <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={svc.name}
                      onChange={(e) => updateService(i, "name", e.target.value)}
                      placeholder="Ex: Corte masculino"
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-foreground">
                        Duração (min) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={svc.duration_minutes}
                        onChange={(e) =>
                          updateService(i, "duration_minutes", Number(e.target.value))
                        }
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground">
                        Preço (R$)
                      </label>
                      <div className="mt-1 flex rounded-md border border-gray-300 overflow-hidden focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary">
                        <span className="inline-flex items-center bg-gray-50 px-3 text-xs text-gray-500 border-r border-gray-300">
                          R$
                        </span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={svc.price_brl}
                          onChange={(e) => updateService(i, "price_brl", e.target.value)}
                          placeholder="0,00"
                          className="flex-1 px-3 py-2 text-sm outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addService}
                className="w-full rounded-md border border-dashed border-secondary px-4 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors"
              >
                + Adicionar outro serviço
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-6 flex gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={goBack}
              disabled={loading}
              className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-60 transition-colors"
            >
              Voltar
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={goNext}
              className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Próximo
            </button>
          ) : (
            <div className="flex flex-1 flex-col gap-2">
              <button
                type="button"
                onClick={() => handleFinish(false)}
                disabled={loading}
                className="w-full rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {loading ? "Salvando..." : "Concluir configuração"}
              </button>
              <button
                type="button"
                onClick={() => handleFinish(true)}
                disabled={loading}
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-60 transition-colors"
              >
                Pular, configurar depois
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
