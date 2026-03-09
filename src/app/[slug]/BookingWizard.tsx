"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatCurrency, formatPhone } from "@/lib/utils";
import { BUSINESS_TYPES, TIMEZONE, MAX_BOOKING_MONTHS_AHEAD, SERVICE_MODES, SERVICE_MODE_ICONS } from "@/lib/constants";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { Star, User, ChevronDown, ChevronLeft, ChevronRight, ArrowRight, Eye, EyeOff, MapPin, Phone, Instagram, ThumbsUp, Globe, Clock, Hourglass, Check, Building2, Home } from "lucide-react";
import { DateInputBR } from "@/components/ui/date-input-br";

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
  theme_color?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  service_mode?: string;
  cancellation_policy_minutes: number;
  slot_interval_minutes: number;
}

interface ServicePublic {
  id: string;
  name: string;
  duration_minutes: number;
  price_cents: number;
  show_price?: boolean;
  image_url?: string;
  photos?: string[];
  description?: string;
  category?: string;
}

interface StaffMember {
  id: string;
  professional_id: string;
  professional: {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
  } | null;
}

interface BookingWizardProps {
  professional: ProfessionalPublic;
  services: ServicePublic[];
  activeDaysOfWeek: number[];
  blockedDates: string[];
  teamMembers?: StaffMember[];
}

interface ReviewPublic {
  id: string;
  rating: number;
  comment?: string;
  photos: string[];
  reply?: string;
  created_at: string;
  clients: { name: string; avatar_url?: string } | null;
  services: { name: string } | null;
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

const STEP_LABELS = ["Serviço", "Profissional", "Data", "Horário", "Confirmar"];

function BookingStepper({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center py-6 px-4">
      {STEP_LABELS.map((label, i) => {
        const num = i + 1;
        const isActive = num === step;
        const isDone = num < step;
        return (
          <div key={num} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-200 ${
                  isDone
                    ? "bg-secondary text-white shadow-sm"
                    : isActive
                    ? "bg-primary text-white shadow-md ring-4 ring-primary/15"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : num}
              </div>
              <span
                className={`hidden text-[11px] font-medium sm:block transition-colors ${
                  isActive ? "text-primary" : isDone ? "text-secondary" : "text-gray-300"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div
                className={`mx-2 mb-4 h-0.5 w-8 sm:w-14 rounded-full transition-colors duration-300 ${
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
  geral: "Geral",
};

function ServiceCard({
  service,
  onSelect,
  categoryLabels,
}: {
  service: ServicePublic;
  onSelect: () => void;
  categoryLabels: Record<string, string>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Build image array: main image + extra photos
  const allImages: string[] = [];
  if (service.image_url) allImages.push(service.image_url);
  if (service.photos?.length) {
    for (const p of service.photos) {
      if (!allImages.includes(p)) allImages.push(p);
    }
  }

  const hasDetails = allImages.length > 0 || service.description;

  function prevImage() {
    setCarouselIndex((i) => (i === 0 ? allImages.length - 1 : i - 1));
  }
  function nextImage() {
    setCarouselIndex((i) => (i === allImages.length - 1 ? 0 : i + 1));
  }

  return (
    <div className={`w-full rounded-2xl border bg-white text-left transition-all duration-200 overflow-hidden ${
      expanded ? "border-primary/20 shadow-lg" : "border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300"
    }`}>
      {/* Collapsed summary — always visible */}
      <button
        type="button"
        onClick={() => hasDetails ? setExpanded((v) => !v) : onSelect()}
        className="w-full text-left group"
      >
        <div className="flex items-stretch">
          {service.image_url && !expanded ? (
            <div className="relative w-20 md:w-28 shrink-0 overflow-hidden">
              <Image
                src={service.image_url}
                alt={service.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="112px"
              />
            </div>
          ) : null}
          <div className="flex-1 p-4 md:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-foreground leading-snug">{service.name}</p>
                  {service.category && service.category !== "geral" && (
                    <span className="inline-flex items-center rounded-full bg-primary/8 px-2 py-0.5 text-xs font-medium text-primary/70">
                      {categoryLabels[service.category] ?? service.category}
                    </span>
                  )}
                </div>
                {!expanded && service.description && (
                  <p className="mt-1 text-xs text-gray-400 line-clamp-2 leading-relaxed">{service.description}</p>
                )}
                <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="h-3 w-3" /> {formatDuration(service.duration_minutes)}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="text-base font-bold text-secondary leading-tight">
                  {service.show_price === false ? (
                    <span className="text-sm font-medium text-gray-400 italic">A consultar</span>
                  ) : (
                    formatCurrency(service.price_cents)
                  )}
                </span>
                {!hasDetails ? (
                  <span className="text-xs rounded-xl bg-secondary/10 text-secondary px-2.5 py-1 font-semibold">Agendar →</span>
                ) : (
                  <ChevronDown className={`h-4 w-4 text-gray-300 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
                )}
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-gray-100">
          {/* Photo carousel */}
          {allImages.length > 0 && (
            <div className="relative w-full aspect-[16/9] bg-gray-100">
              <Image
                src={allImages[carouselIndex]}
                alt={`${service.name} — foto ${carouselIndex + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 512px) 100vw, 512px"
              />
              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white hover:bg-black/60 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white hover:bg-black/60 transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {/* Dots */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {allImages.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setCarouselIndex(i); }}
                        className={`h-1.5 rounded-full transition-all ${i === carouselIndex ? "w-4 bg-white" : "w-1.5 bg-white/60"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Description + CTA */}
          <div className="px-4 md:px-5 py-4 space-y-4">
            {service.description && (
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{service.description}</p>
            )}
            <button
              type="button"
              onClick={onSelect}
              className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-white hover:bg-primary/90 active:scale-[0.98] transition-all shadow-sm"
            >
              Agendar este serviço →
            </button>
          </div>
        </div>
      )}
    </div>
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
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="font-semibold text-foreground">
          {MONTH_NAMES[viewMonth - 1]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          disabled={isAtMax}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Próximo mês"
        >
          <ChevronRight className="h-5 w-5" />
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
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
      {slots.map((time) => (
        <button
          key={time}
          onClick={() => onSelect(time)}
          className="rounded-xl border border-gray-200 bg-white py-3.5 text-center text-sm font-bold text-foreground shadow-sm transition-all hover:border-secondary hover:bg-secondary hover:text-white hover:shadow-md active:scale-95"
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
  performerName,
  date,
  time,
  clientName,
  cancellationPolicyMinutes,
  onReset,
}: {
  professional: ProfessionalPublic;
  service: ServicePublic;
  performerName: string;
  date: string;
  time: string;
  clientName: string;
  cancellationPolicyMinutes: number;
  onReset: () => void;
}) {
  return (
    <div className="space-y-6 text-center">
      <div>
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
          <Hourglass className="h-10 w-10 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          Agendamento solicitado!
        </h2>
        <p className="mt-2 text-gray-500">
          Olá, {clientName}! Seu agendamento foi enviado e está aguardando a confirmação do profissional.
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
            <dt className="text-gray-500">Atendimento por</dt>
            <dd className="font-medium text-foreground">{performerName}</dd>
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
            <dd className="font-bold text-secondary">
              {service.show_price === false ? (
                <span className="text-sm font-medium text-gray-400 italic">A consultar</span>
              ) : (
                formatCurrency(service.price_cents)
              )}
            </dd>
          </div>
        </dl>
      </div>

      <p className="text-sm text-gray-500">
        Você receberá um e-mail de confirmação quando o profissional aprovar o agendamento.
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



      <button
        onClick={onReset}
        className="w-full rounded-xl bg-primary py-3 font-semibold text-white transition-colors hover:bg-primary/90"
      >
        Fazer outro agendamento
      </button>
      <Link
        href="/client/dashboard"
        className="mt-1 block w-full rounded-xl border border-gray-200 py-3 text-center text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
      >
        Ver meus agendamentos
      </Link>
    </div>
  );
}

// ─── Reviews Section ──────────────────────────────────────────────────────────

function ReviewsSection({ professionalId }: { professionalId: string }) {
  const [reviews, setReviews] = useState<ReviewPublic[]>([]);
  const [total, setTotal] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const LIMIT = 5;

  useEffect(() => {
    let cancelled = false;
    async function fetchReviews() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          professional_id: professionalId,
          limit: String(LIMIT),
          offset: String(offset),
        });
        const res = await fetch(`/api/reviews?${params}`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        if (offset === 0) {
          setReviews(data.reviews ?? []);
        } else {
          setReviews((prev) => [...prev, ...(data.reviews ?? [])]);
        }
        setTotal(data.total ?? 0);
        setAverageRating(data.average_rating ?? 0);
        setTotalReviews(data.total_reviews ?? 0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchReviews();
    return () => { cancelled = true; };
  }, [professionalId, offset]);

  if (!loading && totalReviews === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-lg font-semibold text-foreground">Avaliações</h2>

      {/* Summary */}
      {totalReviews > 0 && (
        <div className="flex items-center gap-3 mb-4 rounded-xl bg-amber-50 border border-amber-100 px-4 py-3">
          <span className="font-heading text-3xl font-bold text-foreground">
            {averageRating.toFixed(1)}
          </span>
          <div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={16}
                  className={s <= Math.round(averageRating) ? "text-amber-400 fill-amber-400" : "text-gray-300"}
                />
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{totalReviews} avaliações</p>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {loading && reviews.length === 0 ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 animate-pulse">
              <div className="flex gap-3 mb-3">
                <div className="h-8 w-8 rounded-full bg-gray-100" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-24 rounded bg-gray-100" />
                  <div className="h-3 w-16 rounded bg-gray-100" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-gray-100" />
            </div>
          ))
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-gray-200 bg-white p-4 space-y-2.5">
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {review.clients?.avatar_url ? (
                    <img
                      src={review.clients.avatar_url}
                      alt={review.clients.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                      <User size={14} className="text-gray-400" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground leading-tight">
                      {review.clients?.name ?? "Cliente"}
                    </p>
                    {review.services?.name && (
                      <p className="text-xs text-gray-400">{review.services.name}</p>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-0.5 justify-end">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={12}
                        className={s <= review.rating ? "text-amber-400 fill-amber-400" : "text-gray-300"}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Intl.DateTimeFormat("pt-BR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(review.created_at))}
                  </p>
                </div>
              </div>

              {/* Comment */}
              {review.comment && (
                <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
              )}

              {/* Photos */}
              {review.photos && review.photos.length > 0 && (
                <div className="flex gap-1.5 flex-wrap">
                  {review.photos.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setLightboxPhoto(url)}
                      className="h-14 w-14 rounded-lg overflow-hidden border border-gray-200 hover:opacity-90 transition-opacity"
                    >
                      <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Professional reply */}
              {review.reply && (
                <div className="rounded-lg bg-blue-50 border border-blue-100 p-2.5">
                  <p className="text-xs font-semibold text-blue-700 mb-1">Resposta do profissional</p>
                  <p className="text-sm text-blue-800">{review.reply}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Load more */}
      {reviews.length < total && (
        <button
          onClick={() => setOffset((prev) => prev + LIMIT)}
          disabled={loading}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <ChevronDown size={16} />
          )}
          Ver mais avaliações
        </button>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setLightboxPhoto(null)}
        >
          <img
            src={lightboxPhoto}
            alt="Foto da avaliação"
            className="max-h-[90vh] max-w-[90vw] rounded-xl object-contain"
          />
        </div>
      )}
    </section>
  );
}

// ─── Main Wizard ──────────────────────────────────────────────────────────────

export default function BookingWizard({
  professional,
  services,
  activeDaysOfWeek,
  blockedDates,
  teamMembers = [],
}: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [memberProfiles, setMemberProfiles] = useState<
    Record<string, { serviceIds: string[]; activeDaysOfWeek: number[]; blockedDates: string[] }>
  >({});
  const [memberProfilesLoading, setMemberProfilesLoading] = useState(false);
  // Active availability — updated when a staff member is selected
  const [activeActiveDays, setActiveActiveDays] = useState<number[]>(activeDaysOfWeek);
  const [activeBDates, setActiveBDates] = useState<string[]>(blockedDates);
  const [selectedService, setSelectedService] = useState<ServicePublic | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  // Service mode & address
  const [chosenServiceMode, setChosenServiceMode] = useState<string>("");
  const [addrCep, setAddrCep] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrNeighborhood, setAddrNeighborhood] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrNumber, setAddrNumber] = useState("");
  const [addrComplement, setAddrComplement] = useState("");
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState("");

  // Dynamic category labels
  const [dynamicCategoryLabels, setDynamicCategoryLabels] = useState<Record<string, string>>(CATEGORY_LABELS);

  // Form fields
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Auth flow state
  const [authSubStep, setAuthSubStep] = useState<"phone" | "login" | "register" | "done">("phone");
  const [phoneDDD, setPhoneDDD] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [checkedClientName, setCheckedClientName] = useState("");
  const [checkedEmailHint, setCheckedEmailHint] = useState("");
  const [forgotPasswordSent, setForgotPasswordSent] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regGender, setRegGender] = useState("");
  const [regBirthDate, setRegBirthDate] = useState("");

  // Logged-in client state
  const [loggedInClient, setLoggedInClient] = useState<{
    name: string;
    email: string;
    phone?: string;
  } | null>(null);
  const [clientSessionLoading, setClientSessionLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchMemberProfiles() {
      if (teamMembers.length === 0) {
        setMemberProfiles({});
        return;
      }

      setMemberProfilesLoading(true);
      try {
        const entries = await Promise.allSettled(
          teamMembers.map(async (member) => {
            const slug = member.professional?.slug;
            if (!slug) return null;

            const res = await fetch(`/api/professionals/${slug}`);
            if (!res.ok) return null;

            const data = await res.json();
            return [
              member.id,
              {
                serviceIds: (data.services ?? []).map((s: { id: string }) => s.id),
                activeDaysOfWeek: data.activeDaysOfWeek ?? [],
                blockedDates: data.blockedDates ?? [],
              },
            ] as const;
          })
        );

        if (cancelled) return;

        const nextProfiles: Record<
          string,
          { serviceIds: string[]; activeDaysOfWeek: number[]; blockedDates: string[] }
        > = {};

        for (const entry of entries) {
          if (entry.status !== "fulfilled" || !entry.value) continue;
          nextProfiles[entry.value[0]] = entry.value[1];
        }

        setMemberProfiles(nextProfiles);
      } finally {
        if (!cancelled) setMemberProfilesLoading(false);
      }
    }

    fetchMemberProfiles();

    return () => {
      cancelled = true;
    };
  }, [teamMembers]);

  // Fetch dynamic category labels + client session in parallel
  useEffect(() => {
    async function init() {
      const categoriesPromise = fetch(`/api/service-categories?professional_id=${professional.id}`)
        .then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            const labels: Record<string, string> = { geral: "Geral" };
            for (const cat of data.categories ?? []) {
              labels[cat.slug] = cat.name;
            }
            setDynamicCategoryLabels(labels);
          }
        })
        .catch(() => {});

      const sessionPromise = (async () => {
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
      })();

      await Promise.all([categoriesPromise, sessionPromise]);
    }
    init();
  }, [professional.id]);

  const fetchSlots = useCallback(
    async (date: string, service: ServicePublic) => {
      const activeProfessionalId = selectedStaff?.professional?.id ?? professional.id;
      setLoadingSlots(true);
      setSlotsError("");
      try {
        const res = await fetch(
          `/api/slots?professional_id=${activeProfessionalId}&service_id=${service.id}&date=${date}`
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
    [professional.id, selectedStaff]
  );

  const selectableProfessionals = useMemo(() => {
    if (!selectedService) return [] as Array<{ kind: "owner" | "member"; member?: StaffMember; enabled: boolean }>;

    const options: Array<{ kind: "owner" | "member"; member?: StaffMember; enabled: boolean }> = [
      { kind: "owner", enabled: true },
    ];

    for (const member of teamMembers) {
      const profile = memberProfiles[member.id];
      const enabled =
        !!profile &&
        profile.serviceIds.includes(selectedService.id);

      options.push({ kind: "member", member, enabled });
    }

    return options;
  }, [selectedService, teamMembers, memberProfiles]);

  function handleSelectService(service: ServicePublic) {
    setSelectedService(service);
    setSelectedStaff(null);
    setActiveActiveDays(activeDaysOfWeek);
    setActiveBDates(blockedDates);
    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);

    // Auto-set service mode for non-hybrid professionals
    const mode = professional.service_mode || "presencial";
    if (mode !== "hibrido") {
      setChosenServiceMode(mode);
    } else {
      setChosenServiceMode("");
    }

    setStep(2);
  }

  function handleSelectProfessional(member: StaffMember | null) {
    if (member?.professional) {
      const profile = memberProfiles[member.id];
      setSelectedStaff(member);
      setActiveActiveDays(profile?.activeDaysOfWeek ?? []);
      setActiveBDates(profile?.blockedDates ?? []);
    } else {
      setSelectedStaff(null);
      setActiveActiveDays(activeDaysOfWeek);
      setActiveBDates(blockedDates);
    }

    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);
    setSlotsError("");
    setStep(3);
  }

  function handleSelectDate(date: string) {
    setSelectedDate(date);
    setSelectedTime("");
    if (selectedService) {
      fetchSlots(date, selectedService);
    }
    setStep(4);
  }

  function handleSelectTime(time: string) {
    setSelectedTime(time);
    setStep(5);
  }

  // ─── Phone formatting helper ───────────────────────────────────────────────

  function formatPhoneNumberInput(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 9);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  function getFullPhone(): string {
    return phoneDDD + phoneNumber.replace(/\D/g, "");
  }

  // ─── Auth handlers ─────────────────────────────────────────────────────────

  async function handleCheckPhone() {
    const fullPhone = getFullPhone();
    if (fullPhone.length < 10) {
      setAuthError("Informe um telefone válido com DDD.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/client/check-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const data = await res.json();

      if (data.exists) {
        setCheckedClientName(data.name);
        setCheckedEmailHint(data.email_hint);
        setAuthSubStep("login");
      } else {
        setAuthSubStep("register");
      }
    } catch {
      setAuthError("Erro ao verificar telefone. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLoginByPhone() {
    if (!authPassword) {
      setAuthError("Digite sua senha.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");

    try {
      const fullPhone = getFullPhone();
      const res = await fetch("/api/client/login-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, password: authPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Erro ao fazer login.");
        return;
      }

      setLoggedInClient({
        name: data.client.name,
        email: data.client.email,
        phone: data.client.phone,
      });
      setClientName(data.client.name);
      setClientEmail(data.client.email);
      setClientPhone(data.client.phone ?? "");
      setAuthSubStep("done");
    } catch {
      setAuthError("Erro ao fazer login. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleForgotPasswordByPhone() {
    setForgotPasswordLoading(true);
    setAuthError("");

    try {
      const fullPhone = getFullPhone();
      const res = await fetch("/api/client/forgot-password-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Erro ao enviar e-mail de recuperação.");
        return;
      }

      setCheckedEmailHint(data.email_hint);
      setForgotPasswordSent(true);
    } catch {
      setAuthError("Erro ao enviar e-mail de recuperação.");
    } finally {
      setForgotPasswordLoading(false);
    }
  }

  async function handleRegisterClient(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const fullPhone = getFullPhone();
      const res = await fetch("/api/client/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: regEmail,
          password: regPassword,
          name: regName,
          phone: fullPhone,
          gender: regGender || undefined,
          birth_date: regBirthDate || undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Erro ao cadastrar.");
        return;
      }

      setLoggedInClient({
        name: data.client.name,
        email: data.client.email,
        phone: data.client.phone,
      });
      setClientName(data.client.name);
      setClientEmail(data.client.email);
      setClientPhone(data.client.phone ?? "");
      setAuthSubStep("done");
    } catch {
      setAuthError("Erro ao cadastrar. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  }

  // Assemble full address from structured fields (computed on every render)
  const clientAddress =
    addrStreet || addrNumber
      ? ([
          addrStreet && addrNumber ? `${addrStreet}, ${addrNumber}` : addrStreet || addrNumber,
          addrComplement || null,
          addrNeighborhood || null,
          addrCity && addrState
            ? `${addrCity} - ${addrState}`
            : addrCity || addrState || null,
          addrCep
            ? `CEP ${addrCep.replace(/\D/g, "").replace(/^(\d{5})(\d{3})$/, "$1-$2")}`
            : null,
        ] as (string | null)[])
          .filter((p): p is string => !!p)
          .join(", ")
      : "";

  async function handleCepLookup(cep: string) {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) return;
    setCepLoading(true);
    setCepError("");
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data.erro) {
        setCepError("CEP não encontrado.");
      } else {
        setAddrStreet(data.logradouro || "");
        setAddrNeighborhood(data.bairro || "");
        setAddrCity(data.localidade || "");
        setAddrState(data.uf || "");
      }
    } catch {
      setCepError("Erro ao buscar CEP. Tente novamente.");
    } finally {
      setCepLoading(false);
    }
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedTime) return;

    if (chosenServiceMode === "domicilio" && (!addrStreet.trim() || !addrNumber.trim())) {
      setSubmitError("Informe a rua e o número para o atendimento a domicílio.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professional_id: professional.id,
          store_professional_id: professional.id,
          assigned_professional_id: selectedStaff?.professional?.id ?? professional.id,
          service_id: selectedService.id,
          date: selectedDate,
          start_time: selectedTime,
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone || undefined,
          notes: notes || undefined,
          service_mode: chosenServiceMode || undefined,
          client_address: chosenServiceMode === "domicilio" && clientAddress ? clientAddress : undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error || "Erro ao confirmar agendamento.");
        if (res.status === 409) {
          // Slot was taken — go back to step 4
          setSelectedTime("");
          await fetchSlots(selectedDate, selectedService);
          setStep(4);
        }
      } else {
        setStep(6);
      }
    } catch {
      setSubmitError("Erro ao confirmar agendamento. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setStep(1);
    setSelectedStaff(null);
    setSelectedService(null);
    setSelectedDate("");
    setSelectedTime("");
    setSlots([]);
    setChosenServiceMode("");
    setAddrCep("");
    setAddrStreet("");
    setAddrNeighborhood("");
    setAddrCity("");
    setAddrState("");
    setAddrNumber("");
    setAddrComplement("");
    setCepError("");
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
    // Reset auth state
    setAuthSubStep("phone");
    setAuthPassword("");
    setAuthError("");
    setShowPassword(false);
    setForgotPasswordSent(false);
    setCheckedClientName("");
    setCheckedEmailHint("");
    setRegName("");
    setRegEmail("");
    setRegPassword("");
    setRegGender("");
    setRegBirthDate("");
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
        {/* Profile area */}
        <div className="relative px-4 pb-7" style={{ background: themeColor }}>
          <div className="mx-auto max-w-2xl">
            {/* Logo */}
            <div className="pt-6 mb-4">
              <div
                className="h-20 w-20 rounded-2xl border-4 border-white/90 shadow-xl overflow-hidden"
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
                  <div className="flex h-full w-full items-center justify-center text-white font-bold text-2xl">
                    {initials}
                  </div>
                )}
              </div>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold leading-tight tracking-tight">{professional.business_name}</h1>
            <p className="mt-0.5 text-sm text-white/60 font-medium uppercase tracking-wide">{businessTypeLabel}</p>

            {(professional.about || professional.description) && (
              <p className="mt-2.5 text-sm text-white/80 leading-relaxed">
                {professional.about || professional.description}
              </p>
            )}

            {/* Address — full text below description, links to Maps */}
            {professional.address && (
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(professional.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-start gap-1.5 text-sm text-white/70 hover:text-white transition-colors group w-fit"
              >
                <MapPin className="h-4 w-4 shrink-0 mt-0.5 group-hover:text-white" />
                <span>{professional.address}</span>
              </a>
            )}

            {/* Social + phone row — ALWAYS shown; dimmed if not configured */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {/* Phone */}
              {professional.phone ? (
                <a
                  href={`tel:${professional.phone}`}
                  className="flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{formatPhone(professional.phone)}</span>
                </a>
              ) : (
                <span className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/5 px-3 py-1.5 text-xs text-white/25 select-none">
                  <Phone className="h-3.5 w-3.5" /> —
                </span>
              )}

              {/* Instagram */}
              {professional.instagram ? (
                <a
                  href={buildSocialUrl(professional.instagram, "https://instagram.com/")}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 transition-colors"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  <span>@{professional.instagram.replace(/^@/, "")}</span>
                </a>
              ) : (
                <span className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/5 px-3 py-1.5 text-xs text-white/25 select-none">
                  <Instagram className="h-3.5 w-3.5" /> —
                </span>
              )}

              {/* Facebook */}
              {professional.facebook ? (
                <a
                  href={buildSocialUrl(professional.facebook, "https://facebook.com/")}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 transition-colors"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{professional.facebook.replace(/^@/, "")}</span>
                </a>
              ) : (
                <span className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/5 px-3 py-1.5 text-xs text-white/25 select-none">
                  <ThumbsUp className="h-3.5 w-3.5" /> —
                </span>
              )}

              {/* Website */}
              {professional.website && buildWebsiteUrl(professional.website) ? (
                <a
                  href={buildWebsiteUrl(professional.website)!}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 transition-colors"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Website</span>
                </a>
              ) : (
                <span className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/5 px-3 py-1.5 text-xs text-white/25 select-none">
                  <Globe className="h-3.5 w-3.5" /> —
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Wizard */}
      <main className="mx-auto max-w-2xl px-4 pb-16">
        {step > 0 && step < 6 && <BookingStepper step={step} />}

        {/* Step 1 — Choose Service */}
        {step === 1 && (
          <section>
            <h2 className="mb-5 text-xl font-bold text-foreground tracking-tight">
              Escolha um serviço
            </h2>
            {services.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
                <p className="text-gray-400">Nenhum serviço disponível no momento.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onSelect={() => handleSelectService(service)}
                    categoryLabels={dynamicCategoryLabels}
                  />
                ))}
              </div>
            )}
            <ReviewsSection professionalId={professional.id} />
          </section>
        )}

        {/* Step 2 — Choose Professional */}
        {step === 2 && selectedService && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => setStep(1)}
                className="inline-flex items-center py-2 px-1 min-h-[44px] text-sm text-gray-400 hover:text-primary"
              >
                ← Voltar
              </button>
              <h2 className="text-lg font-semibold text-foreground">
                Quem vai realizar o serviço?
              </h2>
            </div>

            <div className="mb-4 rounded-lg bg-white p-3 text-sm shadow-sm">
              <span className="text-gray-500">Serviço: </span>
              <span className="font-medium text-foreground">{selectedService.name}</span>
            </div>

            {memberProfilesLoading && teamMembers.length > 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">Carregando profissionais...</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {selectableProfessionals.map((option) => {
                  const isOwner = option.kind === "owner";
                  const prof = isOwner ? professional : option.member?.professional;
                  if (!prof) return null;

                  return (
                    <button
                      key={isOwner ? "owner" : option.member?.id}
                      type="button"
                      disabled={!option.enabled}
                      onClick={() => handleSelectProfessional(isOwner ? null : option.member ?? null)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border-2 bg-white p-4 shadow-sm transition-colors ${
                        option.enabled
                          ? "border-transparent hover:border-primary"
                          : "border-gray-100 opacity-50 cursor-not-allowed"
                      }`}
                    >
                      {("logo_url" in prof && prof.logo_url) ? (
                        <Image src={prof.logo_url} alt={prof.name} width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
                      ) : (
                        <div className={`flex h-16 w-16 items-center justify-center rounded-full font-bold text-xl ${isOwner ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"}`}>
                          {prof.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="text-sm font-semibold text-foreground text-center">{prof.name}</span>
                      <span className="text-xs text-gray-400">{isOwner ? "Proprietário" : "Membro"}</span>
                      {!option.enabled && (
                        <span className="text-[11px] text-red-500">Não habilitado para este serviço</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Step 3 — Choose Date (+ mode for hybrid) */}
        {step === 3 && selectedService && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => setStep(2)}
                className="inline-flex items-center py-2 px-1 min-h-[44px] text-sm text-gray-400 hover:text-primary"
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

            {/* Service mode selection for hybrid professionals */}
            {professional.service_mode === "hibrido" && (
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-foreground">Como deseja ser atendido?</p>
                <div className="grid grid-cols-2 gap-3">
                  {(["presencial", "domicilio"] as const).map((mode) => {
                    const ModeIcon = mode === "presencial" ? Building2 : Home;
                    const labels: Record<string, string> = { presencial: "Presencial", domicilio: "A domicílio" };
                    const descs: Record<string, string> = {
                      presencial: "Ir até o local",
                      domicilio: "Atendimento em casa",
                    };
                    const isSelected = chosenServiceMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setChosenServiceMode(mode)}
                        className={`flex flex-col items-center gap-1 rounded-xl border-2 p-4 text-center transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-gray-200 bg-white hover:border-gray-300"
                        }`}
                      >
                        <span className="text-2xl"><ModeIcon className="h-6 w-6" /></span>
                        <span className={`text-sm font-semibold ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {labels[mode]}
                        </span>
                        <span className="text-xs text-gray-500">{descs[mode]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Address form — shown for domicilio mode (hybrid selection or pure domicilio store) */}
            {chosenServiceMode === "domicilio" && (
              <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="mb-3 text-sm font-semibold text-foreground">Endereço de atendimento</p>

                {/* CEP lookup */}
                <div className="mb-3">
                  <label className="mb-1 block text-xs font-medium text-gray-500">CEP</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={9}
                      value={addrCep}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
                        const formatted = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
                        setAddrCep(formatted);
                        if (digits.length === 8) handleCepLookup(digits);
                      }}
                      placeholder="00000-000"
                      className="w-36 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    {cepLoading && <span className="text-xs text-gray-400">Buscando…</span>}
                  </div>
                  {cepError && <p className="mt-1 text-xs text-red-500">{cepError}</p>}
                </div>

                {/* Street + Number */}
                <div className="mb-3 grid grid-cols-[1fr_6rem] gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-500">
                      Rua / Avenida <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="Rua das Flores"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-500">
                      Número <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={addrNumber}
                      onChange={(e) => setAddrNumber(e.target.value)}
                      placeholder="123"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Complement */}
                <div className="mb-3">
                  <label className="mb-1 block text-xs font-medium text-gray-500">
                    Complemento <span className="text-gray-400">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={addrComplement}
                    onChange={(e) => setAddrComplement(e.target.value)}
                    placeholder="Apto 42, Bloco B…"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Neighborhood + City */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-500">Bairro</label>
                    <input
                      type="text"
                      value={addrNeighborhood}
                      onChange={(e) => setAddrNeighborhood(e.target.value)}
                      placeholder="Centro"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-500">Cidade</label>
                    <input
                      type="text"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="São Paulo"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Show calendar only after mode is chosen (or non-hybrid) */}
            {(professional.service_mode !== "hibrido" || chosenServiceMode) ? (
              <BookingCalendar
                activeDaysOfWeek={activeActiveDays}
                blockedDates={activeBDates}
                onSelectDate={handleSelectDate}
              />
            ) : (
              <p className="py-8 text-center text-sm text-gray-400">
                Selecione o modo de atendimento acima para ver as datas disponíveis.
              </p>
            )}
          </section>
        )}

        {/* Step 4 — Choose Time */}
        {step === 4 && selectedService && selectedDate && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center py-2 px-1 min-h-[44px] text-sm text-gray-400 hover:text-primary"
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

        {/* Step 5 — Auth + Confirm */}
        {step === 5 && selectedService && selectedDate && selectedTime && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <button
                onClick={() => {
                  if (authSubStep === "login" || authSubStep === "register") {
                    setAuthSubStep("phone");
                    setAuthError("");
                    setAuthPassword("");
                    setForgotPasswordSent(false);
                  } else {
                    setStep(4);
                  }
                }}
                className="inline-flex items-center py-2 px-1 min-h-[44px] text-sm text-gray-400 hover:text-primary"
              >
                ← Voltar
              </button>
              <h2 className="text-lg font-semibold text-foreground">
                {(loggedInClient || authSubStep === "done") ? "Confirmar agendamento" : "Identificação"}
              </h2>
            </div>

            {/* Booking Summary — always visible */}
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
                  <dt className="text-gray-500">Atendimento por</dt>
                  <dd className="font-medium text-foreground">{selectedStaff?.professional?.name ?? professional.name}</dd>
                </div>
                {chosenServiceMode && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Atendimento</dt>
                    <dd className="flex items-center gap-1 font-medium text-foreground">
                      {(() => { const MI = SERVICE_MODE_ICONS[chosenServiceMode]; return MI ? <MI className="h-3.5 w-3.5" /> : null; })()}
                      {chosenServiceMode === "presencial" ? "Presencial" : chosenServiceMode === "domicilio" ? "A domicílio" : chosenServiceMode}
                    </dd>
                  </div>
                )}
                {chosenServiceMode === "domicilio" && clientAddress && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Endereço</dt>
                    <dd className="font-medium text-foreground text-right max-w-[60%]">{clientAddress}</dd>
                  </div>
                )}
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
                  <dd className="font-bold text-secondary">
                    {selectedService.show_price === false ? (
                      <span className="font-medium text-gray-400 italic">A consultar</span>
                    ) : (
                      formatCurrency(selectedService.price_cents)
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            {clientSessionLoading ? (
              <div className="py-12 text-center text-gray-400">Carregando…</div>
            ) : (loggedInClient || authSubStep === "done") ? (
              /* ── Authenticated: show confirm form ── */
              <>
                <div className="mb-4 flex items-center justify-between rounded-xl border border-secondary/20 bg-secondary/5 px-4 py-3 text-sm">
                  <span className="text-gray-700">
                    Logado como <strong>{loggedInClient?.name || clientName}</strong>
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
                      setAuthSubStep("phone");
                    }}
                    className="text-xs text-secondary hover:underline"
                  >
                    Não é você? Sair
                  </button>
                </div>

                <form onSubmit={handleConfirm} className="space-y-4">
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
              </>
            ) : (
              /* ── Not authenticated: auth sub-steps ── */
              <>
                {/* Sub-step: Phone input */}
                {authSubStep === "phone" && (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                      Informe seu telefone para identificarmos você:
                    </p>
                    <div className="flex gap-2">
                      <div className="w-24">
                        <label className="mb-1 block text-xs font-medium text-gray-500">
                          DDD
                        </label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={2}
                          value={phoneDDD}
                          onChange={(e) =>
                            setPhoneDDD(e.target.value.replace(/\D/g, "").slice(0, 2))
                          }
                          placeholder="11"
                          className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm text-center outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="mb-1 block text-xs font-medium text-gray-500">
                          Número
                        </label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={phoneNumber}
                          onChange={(e) =>
                            setPhoneNumber(formatPhoneNumberInput(e.target.value))
                          }
                          placeholder="99999-9999"
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>

                    {authError && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                        {authError}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleCheckPhone}
                      disabled={
                        authLoading ||
                        phoneDDD.length < 2 ||
                        phoneNumber.replace(/\D/g, "").length < 8
                      }
                      className="w-full rounded-xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {authLoading ? (
                        "Verificando…"
                      ) : (
                        <>
                          Continuar <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Sub-step: Login (phone found) */}
                {authSubStep === "login" && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                      <p className="text-sm font-medium text-green-800">
                        Olá, {checkedClientName}!
                      </p>
                      <p className="mt-1 text-xs text-green-600">
                        Encontramos sua conta. Digite sua senha para continuar.
                      </p>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground">
                        Senha
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleLoginByPhone();
                            }
                          }}
                          placeholder="Digite sua senha"
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {authError && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                        {authError}
                      </div>
                    )}

                    {forgotPasswordSent ? (
                      <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                        E-mail de recuperação enviado para{" "}
                        <strong>{checkedEmailHint}</strong>. Verifique sua caixa
                        de entrada.
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleForgotPasswordByPhone}
                        disabled={forgotPasswordLoading}
                        className="text-sm text-secondary hover:underline"
                      >
                        {forgotPasswordLoading
                          ? "Enviando…"
                          : "Esqueci minha senha"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleLoginByPhone}
                      disabled={authLoading || !authPassword}
                      className="w-full rounded-xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {authLoading ? "Entrando…" : "Entrar e Continuar"}
                    </button>
                  </div>
                )}

                {/* Sub-step: Register (phone not found) */}
                {authSubStep === "register" && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-sm font-medium text-amber-800">
                        Não encontramos uma conta com este telefone.
                      </p>
                      <p className="mt-1 text-xs text-amber-600">
                        Crie sua conta para continuar com o agendamento.
                      </p>
                    </div>

                    <form onSubmit={handleRegisterClient} className="space-y-3">
                      <div>
                        <label className="mb-1 block text-sm font-medium text-foreground">
                          Nome completo <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Seu nome completo"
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
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="seu@email.com"
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-foreground">
                          Telefone
                        </label>
                        <input
                          type="tel"
                          readOnly
                          value={`(${phoneDDD}) ${phoneNumber}`}
                          className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-foreground">
                          Senha <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-sm font-medium text-foreground">
                            Gênero{" "}
                            <span className="text-gray-400 text-xs">(opcional)</span>
                          </label>
                          <select
                            value={regGender}
                            onChange={(e) => setRegGender(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                          >
                            <option value="">Selecione</option>
                            <option value="male">Masculino</option>
                            <option value="female">Feminino</option>
                            <option value="other">Outro</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-sm font-medium text-foreground">
                            Nascimento{" "}
                            <span className="text-gray-400 text-xs">(opcional)</span>
                          </label>
                          <DateInputBR
                            value={regBirthDate}
                            onChange={(iso) => setRegBirthDate(iso)}
                            max={new Date().toISOString().split("T")[0]}
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>

                      {authError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                          {authError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full rounded-xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {authLoading ? "Cadastrando…" : "Criar Conta e Continuar"}
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Step 6 — Confirmation */}
        {step === 6 && selectedService && selectedDate && selectedTime && (
          <div className="pt-4">
            <BookingConfirmation
              professional={professional}
              service={selectedService}
              performerName={selectedStaff?.professional?.name ?? professional.name}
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
            <div className="flex flex-col items-center gap-1.5 text-sm text-gray-500">
              {professional.address && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(professional.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-center gap-1 hover:text-primary transition-colors text-center max-w-sm"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" /> {professional.address}
                </a>
              )}
              {professional.phone && (
                <a
                  href={`tel:${professional.phone}`}
                  className="flex items-center gap-1 hover:text-primary transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" /> {formatPhone(professional.phone)}
                </a>
              )}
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
