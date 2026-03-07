"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatCurrency } from "@/lib/utils";
import { BUSINESS_TYPES, TIMEZONE, MAX_BOOKING_MONTHS_AHEAD } from "@/lib/constants";
import { generateBookingConfirmationLink } from "@/lib/whatsapp";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProfessionalPublic {
  id: string;
  name: string;
  business_name: string;
  business_type: string;
  description?: string;
  about?: string;
  address?: string;
  phone?: string;
  logo_url?: string;
  banner_url?: string;
  theme_color?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  cancellation_policy_minutes: number;
  slot_interval_minutes: number;
}

interface ServicePublic {
  id: string;
  name: string;
  duration_minutes: number;
  price_cents: number;
  image_url?: string;
  description?: string;
  category?: string;
}

interface BookingWizardProps {
  professional: ProfessionalPublic;
  services: ServicePublic[];
  activeDaysOfWeek: number[];
  blockedDates: string[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getTodayInSP(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDatePT(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

// ─── Step Indicator ───────────────────────────────────────────────────────────

const STEP_LABELS = ["Serviço", "Data", "Horário", "Dados", "Confirmação"];

function BookingStepper({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-1 py-4">
      {STEP_LABELS.map((label, i) => {
        const num = i + 1;
        const isActive = num === step;
        const isDone = num < step;
        return (
          <div key={num} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                  isDone
                    ? "bg-secondary text-white"
                    : isActive
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-400"
                }`}
              >
                {isDone ? "✓" : num}
              </div>
              <span
                className={`mt-1 hidden text-xs sm:block ${
                  isActive ? "font-semibold text-primary" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div
                className={`mx-1 h-0.5 w-8 sm:w-12 ${
                  isDone ? "bg-secondary" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Service Card ─────────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  corte: "Corte",
  barba: "Barba",
  combo: "Combo",
  coloracao: "Coloração",
  tratamento: "Tratamento",
  infantil: "Infantil",
  geral: "Geral",
};

function ServiceCard({
  service,
  onSelect,
}: {
  service: ServicePublic;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="w-full rounded-xl border border-gray-200 bg-white text-left shadow-sm transition-all hover:border-secondary hover:shadow-md active:scale-95 overflow-hidden"
    >
      <div className="flex items-stretch">
        {service.image_url ? (
          <div className="relative w-24 shrink-0">
            <Image
              src={service.image_url}
              alt={service.name}
              fill
              className="object-cover"
              sizes="96px"
            />
          </div>
        ) : null}
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-foreground">{service.name}</p>
                {service.category && service.category !== "geral" && (
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
                    {CATEGORY_LABELS[service.category] ?? service.category}
                  </span>
                )}
              </div>
              {service.description && (
                <p className="mt-1 text-xs text-gray-500 line-clamp-2">{service.description}</p>
              )}
              <p className="mt-1.5 text-sm text-gray-500">
                ⏱ {formatDuration(service.duration_minutes)}
              </p>
            </div>
            <span className="shrink-0 text-lg font-bold text-secondary">
              {formatCurrency(service.price_cents)}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── Calendar ─────────────────────────────────────────────────────────────────

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function BookingCalendar({
  activeDaysOfWeek,
  blockedDates,
  onSelectDate,
}: {
  activeDaysOfWeek: number[];
  blockedDates: string[];
  onSelectDate: (date: string) => void;
}) {
  const today = getTodayInSP();
  const [year, todayMonth, todayDay] = today.split("-").map(Number);
  const [viewYear, setViewYear] = useState(year);
  const [viewMonth, setViewMonth] = useState(todayMonth); // 1-12

  const maxYear = (todayMonth + MAX_BOOKING_MONTHS_AHEAD) > 12 ? year + 1 : year;
  const maxMonth = (todayMonth + MAX_BOOKING_MONTHS_AHEAD) > 12
    ? (todayMonth + MAX_BOOKING_MONTHS_AHEAD) % 12 || 12
    : todayMonth + MAX_BOOKING_MONTHS_AHEAD;

  const isAtMax = viewYear > maxYear || (viewYear === maxYear && viewMonth >= maxMonth);
  const isAtMin = viewYear === year && viewMonth === todayMonth;

  function prevMonth() {
    if (isAtMin) return;
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (isAtMax) return;
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  // Build calendar grid
  const firstDayOfMonth = new Date(viewYear, viewMonth - 1, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();

  function isDisabled(day: number): boolean {
    const dateStr = `${viewYear}-${String(viewMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (dateStr < today) return true;
    const dayOfWeek = new Date(viewYear, viewMonth - 1, day).getDay();
    if (!activeDaysOfWeek.includes(dayOfWeek)) return true;
    if (blockedDates.includes(dateStr)) return true;
    return false;
  }

  function isToday(day: number): boolean {
    return (
      viewYear === year &&
      viewMonth === todayMonth &&
      day === todayDay
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={prevMonth}
          disabled={isAtMin}
          className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Mês anterior"
        >
          ‹
        </button>
        <span className="font-semibold text-foreground">
          {MONTH_NAMES[viewMonth - 1]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          disabled={isAtMax}
          className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Próximo mês"
        >
          ›
        </button>
      </div>

      {/* Day names */}
      <div className="mb-2 grid grid-cols-7 text-center text-xs font-medium text-gray-400">
        {DAY_NAMES.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1 text-sm">
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const disabled = isDisabled(day);
          const todayMark = isToday(day);
          return (
            <button
              key={day}
              disabled={disabled}
              onClick={() => {
                const dateStr = `${viewYear}-${String(viewMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                onSelectDate(dateStr);
              }}
              className={`aspect-square rounded-lg text-center font-medium transition-colors ${
                disabled
                  ? "cursor-not-allowed text-gray-300"
                  : todayMark
                  ? "bg-primary/10 text-primary hover:bg-primary hover:text-white"
                  : "text-foreground hover:bg-secondary hover:text-white"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-center text-xs text-gray-400">
        Dias cinzas não têm disponibilidade
      </p>
    </div>
  );
}

// ─── Time Slot Grid ───────────────────────────────────────────────────────────

function TimeSlotGrid({
  slots,
  onSelect,
}: {
  slots: string[];
  onSelect: (time: string) => void;
}) {
  if (slots.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <p className="text-gray-500">
          Nenhum horário disponível nesta data. Tente outra data.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {slots.map((time) => (
        <button
          key={time}
          onClick={() => onSelect(time)}
          className="rounded-xl border border-gray-200 bg-white py-3 text-center text-sm font-semibold text-foreground shadow-sm transition-all hover:border-secondary hover:bg-secondary hover:text-white active:scale-95"
        >
          {time}
        </button>
      ))}
    </div>
  );
}

// ─── Booking Confirmation ─────────────────────────────────────────────────────

function BookingConfirmation({
  professional,
  service,
  date,
  time,
  clientName,
  cancellationPolicyMinutes,
  onReset,
}: {
  professional: ProfessionalPublic;
  service: ServicePublic;
  date: string;
  time: string;
  clientName: string;
  cancellationPolicyMinutes: number;
  onReset: () => void;
}) {
  return (
    <div className="space-y-6 text-center">
      <div>
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-secondary/10 text-4xl">
          ✅
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          Agendamento confirmado!
        </h2>
        <p className="mt-2 text-gray-500">
          Olá, {clientName}! Seu agendamento foi realizado com sucesso.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm">
        <h3 className="mb-3 font-semibold text-foreground">Resumo</h3>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Profissional</dt>
            <dd className="font-medium text-foreground">{professional.business_name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Serviço</dt>
            <dd className="font-medium text-foreground">{service.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Data</dt>
            <dd className="font-medium text-foreground">{formatDatePT(date)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Horário</dt>
            <dd className="font-medium text-foreground">{time}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Duração</dt>
            <dd className="font-medium text-foreground">{formatDuration(service.duration_minutes)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Valor</dt>
            <dd className="font-bold text-secondary">{formatCurrency(service.price_cents)}</dd>
          </div>
        </dl>
      </div>

      <p className="text-sm text-gray-500">
        Você receberá um e-mail de confirmação em breve.
      </p>

      {cancellationPolicyMinutes > 0 && (
        <div className="rounded-lg bg-amber-50 p-4 text-left text-sm text-amber-700">
          <strong>Política de cancelamento:</strong> Cancelamentos devem ser
          feitos com pelo menos{" "}
          {cancellationPolicyMinutes >= 60
            ? `${Math.floor(cancellationPolicyMinutes / 60)}h`
            : `${cancellationPolicyMinutes} min`}{" "}
          de antecedência.
        </div>
      )}

      {professional.phone && (
        <a
          href={generateBookingConfirmationLink({
            professionalPhone: professional.phone,
            clientName,
            serviceName: service.name,
            date: formatDatePT(date),
            time,
            businessName: professional.business_name,
          })}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#25D366" }}
        >
          💬 Confirmar via WhatsApp
        </a>
      )}

      <button
        onClick={onReset}
        className="w-full rounded-xl bg-primary py-3 font-semibold text-white transition-colors hover:bg-primary/90"
      >
        Fazer outro agendamento
      </button>
    </div>
  );
}

// ─── Main Wizard ──────────────────────────────────────────────────────────────

export default function BookingWizard({
  professional,
  services,
  activeDaysOfWeek,
  blockedDates,
}: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<ServicePublic | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  // Form fields
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Logged-in client state
  const [loggedInClient, setLoggedInClient] = useState<{
    name: string;
    email: string;
    phone?: string;
  } | null>(null);
  const [clientSessionLoading, setClientSessionLoading] = useState(true);

  useEffect(() => {
    async function fetchClientSession() {
      try {
        const supabase = createSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setClientSessionLoading(false);
          return;
        }

        const res = await fetch("/api/client/profile");
        if (res.ok) {
          const data = await res.json();
          const c = data.client;
          setLoggedInClient({ name: c.name, email: c.email, phone: c.phone });
          setClientName(c.name);
          setClientEmail(c.email);
          setClientPhone(c.phone ?? "");
        }
      } catch {
        // ignore
      } finally {
        setClientSessionLoading(false);
      }
    }
    fetchClientSession();
  }, []);

  const fetchSlots = useCallback(
    async (date: string, service: ServicePublic) => {
      setLoadingSlots(true);
      setSlotsError("");
      try {
        const res = await fetch(
          `/api/slots?professional_id=${professional.id}&service_id=${service.id}&date=${date}`
        );
        const json = await res.json();
        if (!res.ok) {
          setSlotsError(json.error || "Erro ao buscar horários.");
          setSlots([]);
        } else {
          setSlots(json.slots ?? []);
        }
      } catch {
        setSlotsError("Erro ao buscar horários. Tente novamente.");
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    },
    [professional.id]
  );

  function handleSelectService(service: ServicePublic) {
    setSelectedService(service);
    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);
    setStep(2);
  }

  function handleSelectDate(date: string) {
    setSelectedDate(date);
    setSelectedTime("");
    if (selectedService) {
      fetchSlots(date, selectedService);
    }
    setStep(3);
  }

  function handleSelectTime(time: string) {
    setSelectedTime(time);
    setStep(4);
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedTime) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professional_id: professional.id,
          service_id: selectedService.id,
          date: selectedDate,
          start_time: selectedTime,
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone || undefined,
          notes: notes || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error || "Erro ao confirmar agendamento.");
        if (res.status === 409) {
          // Slot was taken — go back to step 3
          setSelectedTime("");
          await fetchSlots(selectedDate, selectedService);
          setStep(3);
        }
      } else {
        setStep(5);
      }
    } catch {
      setSubmitError("Erro ao confirmar agendamento. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setStep(1);
    setSelectedService(null);
    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);
    if (loggedInClient) {
      setClientName(loggedInClient.name);
      setClientEmail(loggedInClient.email);
      setClientPhone(loggedInClient.phone ?? "");
    } else {
      setClientName("");
      setClientEmail("");
      setClientPhone("");
    }
    setNotes("");
    setSubmitError("");
    setSlotsError("");
  }

  const businessTypeLabel =
    BUSINESS_TYPES[professional.business_type as keyof typeof BUSINESS_TYPES] ??
    professional.business_type;

  const themeColor = professional.theme_color ?? "#1E3A5F";

  const initials = professional.business_name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  function buildSocialUrl(value: string, prefix: string): string {
    if (value.startsWith("http")) return value;
    const handle = value.replace(/^@/, "");
    return `${prefix}${handle}`;
  }

  function buildWebsiteUrl(value: string): string | null {
    try {
      const url = value.startsWith("http") ? value : `https://${value}`;
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="relative text-white">
        {/* Banner */}
        <div
          className="relative h-48 md:h-64 w-full"
          style={{
            background: professional.banner_url
              ? undefined
              : `linear-gradient(135deg, ${themeColor}, ${themeColor}bb)`,
          }}
        >
          {professional.banner_url && (
            <Image
              src={professional.banner_url}
              alt="Banner"
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>

        {/* Profile area */}
        <div className="relative px-4 pb-6" style={{ background: themeColor }}>
          <div className="mx-auto max-w-lg">
            {/* Logo overlapping banner */}
            <div className="-mt-12 mb-4 flex items-end gap-4">
              <div
                className="h-20 w-20 rounded-full border-4 border-white shadow-lg overflow-hidden flex-shrink-0"
                style={{ background: themeColor }}
              >
                {professional.logo_url ? (
                  <Image
                    src={professional.logo_url}
                    alt={professional.business_name}
                    width={80}
                    height={80}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white font-bold text-xl">
                    {initials}
                  </div>
                )}
              </div>
            </div>

            <h1 className="text-2xl font-bold">{professional.business_name}</h1>
            <p className="text-sm text-blue-200">{businessTypeLabel}</p>

            {(professional.about || professional.description) && (
              <p className="mt-2 text-sm text-blue-100 leading-relaxed">
                {professional.about || professional.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-4 text-sm text-blue-200">
              {professional.address && (
                <span>📍 {professional.address}</span>
              )}
              {professional.phone && (
                <span>📞 {professional.phone}</span>
              )}
            </div>

            {/* Social links */}
            {(professional.instagram || professional.facebook || professional.website) && (
              <div className="mt-3 flex flex-wrap gap-3">
                {professional.instagram && (
                  <a
                    href={buildSocialUrl(professional.instagram, "https://instagram.com/")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                  >
                    📸 Instagram
                  </a>
                )}
                {professional.facebook && (
                  <a
                    href={buildSocialUrl(professional.facebook, "https://facebook.com/")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                  >
                    👍 Facebook
                  </a>
                )}
                {professional.website && buildWebsiteUrl(professional.website) && (
                  <a
                    href={buildWebsiteUrl(professional.website)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                  >
                    🌐 Website
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Wizard */}
      <main className="mx-auto max-w-lg px-4 pb-12">
        {step < 5 && <BookingStepper step={step} />}

        {/* Step 1 — Choose Service */}
        {step === 1 && (
          <section>
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Escolha um serviço
            </h2>
            {services.length === 0 ? (
              <p className="text-gray-500">
                Nenhum serviço disponível no momento.
              </p>
            ) : (
              <div className="space-y-3">
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onSelect={() => handleSelectService(service)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Step 2 — Choose Date */}
        {step === 2 && selectedService && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => setStep(1)}
                className="text-sm text-gray-400 hover:text-primary"
              >
                ← Voltar
              </button>
              <h2 className="text-lg font-semibold text-foreground">
                Escolha uma data
              </h2>
            </div>
            <div className="mb-3 rounded-lg bg-white p-3 text-sm shadow-sm">
              <span className="text-gray-500">Serviço: </span>
              <span className="font-medium text-foreground">
                {selectedService.name}
              </span>
            </div>
            <BookingCalendar
              activeDaysOfWeek={activeDaysOfWeek}
              blockedDates={blockedDates}
              onSelectDate={handleSelectDate}
            />
          </section>
        )}

        {/* Step 3 — Choose Time */}
        {step === 3 && selectedService && selectedDate && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => setStep(2)}
                className="text-sm text-gray-400 hover:text-primary"
              >
                ← Voltar
              </button>
              <h2 className="text-lg font-semibold text-foreground">
                Escolha um horário
              </h2>
            </div>
            <div className="mb-3 rounded-lg bg-white p-3 text-sm shadow-sm">
              <span className="text-gray-500">Data: </span>
              <span className="font-medium text-foreground">
                {formatDatePT(selectedDate)}
              </span>
            </div>
            {loadingSlots ? (
              <div className="py-12 text-center text-gray-400">
                Carregando horários…
              </div>
            ) : slotsError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {slotsError}
              </div>
            ) : (
              <TimeSlotGrid slots={slots} onSelect={handleSelectTime} />
            )}
          </section>
        )}

        {/* Step 4 — Client Data */}
        {step === 4 && selectedService && selectedDate && selectedTime && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => setStep(3)}
                className="text-sm text-gray-400 hover:text-primary"
              >
                ← Voltar
              </button>
              <h2 className="text-lg font-semibold text-foreground">
                Seus dados
              </h2>
            </div>

            {/* Booking Summary */}
            <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Resumo
              </h3>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Serviço</dt>
                  <dd className="font-medium text-foreground">{selectedService.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Data</dt>
                  <dd className="font-medium text-foreground">{formatDatePT(selectedDate)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Horário</dt>
                  <dd className="font-medium text-foreground">{selectedTime}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Duração</dt>
                  <dd className="font-medium text-foreground">{formatDuration(selectedService.duration_minutes)}</dd>
                </div>
                <div className="flex justify-between border-t pt-1">
                  <dt className="font-semibold text-foreground">Total</dt>
                  <dd className="font-bold text-secondary">{formatCurrency(selectedService.price_cents)}</dd>
                </div>
              </dl>
            </div>

            {/* Logged-in client info */}
            {!clientSessionLoading && loggedInClient && (
              <div className="mb-4 flex items-center justify-between rounded-xl border border-secondary/20 bg-secondary/5 px-4 py-3 text-sm">
                <span className="text-gray-700">
                  Logado como <strong>{loggedInClient.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const supabase = createSupabaseClient();
                    await supabase.auth.signOut();
                    setLoggedInClient(null);
                    setClientName("");
                    setClientEmail("");
                    setClientPhone("");
                  }}
                  className="text-xs text-secondary hover:underline"
                >
                  Não é você? Sair
                </button>
              </div>
            )}

            {/* Login nudge for non-logged users */}
            {!clientSessionLoading && !loggedInClient && (
              <div className="mb-4 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-500">
                Já tem conta?{" "}
                <Link
                  href="/client/login"
                  className="font-medium text-secondary hover:underline"
                >
                  Faça login para agendar mais rápido
                </Link>
              </div>
            )}

            <form onSubmit={handleConfirm} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Nome completo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  E-mail <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Telefone / WhatsApp{" "}
                  <span className="text-gray-400">(recomendado)</span>
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Observações{" "}
                  <span className="text-gray-400">(opcional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Quero corte degradê"
                  rows={3}
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {submitError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Confirmando…" : "Confirmar Agendamento"}
              </button>
            </form>
          </section>
        )}

        {/* Step 5 — Confirmation */}
        {step === 5 && selectedService && selectedDate && selectedTime && (
          <div className="pt-4">
            <BookingConfirmation
              professional={professional}
              service={selectedService}
              date={selectedDate}
              time={selectedTime}
              clientName={clientName}
              cancellationPolicyMinutes={professional.cancellation_policy_minutes}
              onReset={handleReset}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-6 px-4 text-center">
        <div className="mx-auto max-w-lg space-y-2">
          {(professional.address || professional.phone) && (
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
              {professional.address && <span>📍 {professional.address}</span>}
              {professional.phone && <span>📞 {professional.phone}</span>}
            </div>
          )}
          <p className="text-xs text-gray-400">
            Agendamento online por{" "}
            <a
              href="https://bokkai.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Bokkai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
