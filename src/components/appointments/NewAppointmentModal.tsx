"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { DateInputBR } from "@/components/ui/date-input-br";

interface NewAppointmentModalProps {
  professionalId: string;
  services: { id: string; name: string; duration_minutes: number }[];
  onSuccess: () => void;
  onClose: () => void;
}

function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 11)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function NewAppointmentModal({
  professionalId,
  services,
  onSuccess,
  onClose,
}: NewAppointmentModalProps) {
  // Step 1: phone search
  // Step 2: client info (found or new)
  // Step 3: service/date/time
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [phone, setPhone] = useState("");
  const [searching, setSearching] = useState(false);

  // Step 2
  type ClientInfo = { id?: string; name: string; email: string; phone: string };
  const [foundClient, setFoundClient] = useState<ClientInfo | null>(null);
  const [isNewClient, setIsNewClient] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");

  // Step 3
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Sao_Paulo",
  });
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch slots when date or service changes (step 3)
  useEffect(() => {
    if (step !== 3 || !date || !serviceId) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSelectedTime("");

    const params = new URLSearchParams({
      professional_id: professionalId,
      service_id: serviceId,
      date,
    });

    fetch(`/api/slots?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled)
          // API returns string[], convert to {time, available} objects
          setSlots(
            (data.slots ?? []).map((t: string) => ({ time: t, available: true }))
          );
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [step, date, serviceId, professionalId]);

  async function handleSearch() {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 11) {
      toast.error("Digite um telefone válido com DDD.");
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `/api/clients/search?phone=${encodeURIComponent(digits)}`
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao buscar cliente.");
        return;
      }
      if (data.exists) {
        setFoundClient(data.client);
        setIsNewClient(false);
      } else {
        setFoundClient(null);
        setIsNewClient(true);
      }
      setStep(2);
    } finally {
      setSearching(false);
    }
  }

  async function handleConfirm() {
    const clientPhone = phone.replace(/\D/g, "");
    const clientName = foundClient ? foundClient.name : newName.trim();
    const clientEmail = foundClient ? foundClient.email : newEmail.trim();

    if (!clientPhone || !serviceId || !date || !selectedTime) {
      toast.error("Preencha todos os campos.");
      return;
    }
    if (isNewClient) {
      if (!clientName) {
        toast.error("Nome do cliente é obrigatório.");
        return;
      }
      if (!clientEmail) {
        toast.error("E-mail do cliente é obrigatório.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const body: Record<string, string> = {
        phone: clientPhone,
        service_id: serviceId,
        date,
        start_time: selectedTime,
      };
      if (isNewClient) {
        body.name = clientName;
        body.email = clientEmail;
      }

      const res = await fetch("/api/appointments/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao criar agendamento.");
        return;
      }
      toast.success("Agendamento criado com sucesso!");
      onSuccess();
    } finally {
      setSubmitting(false);
    }
  }

  const selectedService = services.find((s) => s.id === serviceId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Novo Encaixe
            </h2>
            <p className="text-xs text-gray-400">
              Passo {step} de 3
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step indicators */}
        <div className="flex gap-1 px-6 pt-4">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                s <= step ? "bg-secondary" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        {/* Step 1: Phone Search */}
        {step === 1 && (
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone do cliente
              </label>
              <input
                type="tel"
                placeholder="(11) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                onClick={onClose}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSearch}
                disabled={searching}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {searching ? "Buscando…" : "Buscar"}
              </button>
            </div>
          </div>
        )}

        {/* Step 2a: Client found */}
        {step === 2 && !isNewClient && foundClient && (
          <div className="px-6 py-5 space-y-4">
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 space-y-1">
              <p className="text-sm font-semibold text-green-700">
                ✅ Cliente encontrado!
              </p>
              <p className="text-sm text-green-800 font-medium">
                {foundClient.name}
              </p>
              <p className="text-xs text-green-600">{foundClient.email}</p>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                onClick={() => setStep(1)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Voltar
              </button>
              <button
                onClick={() => setStep(3)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* Step 2b: Client not found */}
        {step === 2 && isNewClient && (
          <div className="px-6 py-5 space-y-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
              <p className="text-sm font-medium text-blue-700">
                ℹ️ Cliente não encontrado
              </p>
              <p className="mt-1 text-xs text-blue-600">
                Preencha os dados para criar um novo cliente.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome *
              </label>
              <input
                type="text"
                placeholder="Nome completo"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone
              </label>
              <input
                type="tel"
                value={phone}
                disabled
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail *
              </label>
              <input
                type="email"
                placeholder="email@exemplo.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
              <p className="mt-1 text-xs text-gray-500">
                O cliente receberá o agendamento por e-mail.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                onClick={() => setStep(1)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Voltar
              </button>
              <button
                onClick={() => {
                  if (!newName.trim()) {
                    toast.error("Nome é obrigatório.");
                    return;
                  }
                  if (!newEmail.trim()) {
                    toast.error("E-mail é obrigatório.");
                    return;
                  }
                  setStep(3);
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Service, date, time */}
        {step === 3 && (
          <div className="px-6 py-5 space-y-4">
            {/* Service */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Serviço
              </label>
              <select
                value={serviceId}
                onChange={(e) => {
                  setServiceId(e.target.value);
                  setSelectedTime("");
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.duration_minutes} min)
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data
              </label>
              <DateInputBR
                min={today}
                value={date}
                onChange={(val) => {
                  setDate(val);
                  setSelectedTime("");
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            {/* Time slots */}
            {date && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horário{" "}
                  {selectedService && (
                    <span className="text-gray-400 font-normal">
                      ({selectedService.duration_minutes} min)
                    </span>
                  )}
                </label>
                {loadingSlots ? (
                  <p className="text-sm text-gray-400">Carregando horários…</p>
                ) : slots.filter((s) => s.available).length === 0 ? (
                  <p className="text-sm text-gray-500">
                    Nenhum horário disponível nesta data.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                    {slots
                      .filter((s) => s.available)
                      .map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setSelectedTime(slot.time)}
                          className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                            selectedTime === slot.time
                              ? "border-secondary bg-secondary text-white"
                              : "border-gray-200 text-gray-700 hover:border-secondary hover:bg-secondary/5"
                          }`}
                        >
                          {slot.time}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-1">
              <button
                onClick={() => setStep(2)}
                disabled={submitting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Voltar
              </button>
              <button
                onClick={handleConfirm}
                disabled={submitting || !selectedTime}
                className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-secondary/90 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Confirmando…" : "Confirmar"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
