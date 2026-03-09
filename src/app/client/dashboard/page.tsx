"use client";

import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  LogOut,
  Calendar,
  History,
  User,
  Zap,
  X,
  Clock,
  Trash2,
  Star,
  Upload,
  ImagePlus,
  Building2,
  RefreshCw,
  CalendarCheck,
  ChevronRight,
  MapPin,
  Phone,
  UserCheck,
} from "lucide-react";
import { FadeIn, ConfirmDialog } from "@/components/ui";
import { formatCurrency, formatPhone } from "@/lib/utils";
import type { Client, Appointment, Review } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AppointmentWithDetails {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: Appointment["status"];
  notes?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  created_at: string;
  services: {
    id: string;
    name: string;
    price_cents: number;
    duration_minutes: number;
  } | null;
  store: {
    id: string;
    name: string;
    business_name: string;
    slug: string;
    phone?: string;
    address?: string;
  } | null;
  /** @deprecated kept for compatibility – use `store` instead */
  professionals?: AppointmentWithDetails["store"];
}

type DashboardTab = "upcoming" | "history" | "reviews" | "recent" | "profile";

const MAX_REVIEW_COMMENT_LENGTH = 500;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDatePT(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatDateShort(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function getInitials(name: string): string {
  return name.split(" ").slice(0, 2).map((n) => n.charAt(0).toUpperCase()).join("");
}

function todayISO(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: AppointmentWithDetails["status"] }) {
  const config: Record<string, { label: string; cls: string }> = {
    pending:   { label: "Aguardando", cls: "bg-yellow-100 text-yellow-700" },
    confirmed: { label: "Confirmado", cls: "bg-emerald-100 text-emerald-700" },
    completed: { label: "Concluído", cls: "bg-blue-100 text-blue-700" },
    cancelled: { label: "Cancelado", cls: "bg-red-100 text-red-500" },
  };
  const c = config[status] ?? { label: status, cls: "bg-gray-100 text-gray-500" };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${c.cls}`}>
      {c.label}
    </span>
  );
}

// ─── Star Picker ──────────────────────────────────────────────────────────────

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110 active:scale-95"
        >
          <Star
            size={36}
            className={s <= (hovered || value) ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}
          />
        </button>
      ))}
    </div>
  );
}

// ─── Star Display ─────────────────────────────────────────────────────────────

function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={s <= rating ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}
        />
      ))}
    </div>
  );
}

// ─── Review Modal ─────────────────────────────────────────────────────────────

function ReviewModal({
  appointment,
  onClose,
  onSubmitted,
}: {
  appointment: AppointmentWithDetails;
  onClose: () => void;
  onSubmitted: (review: Review) => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const LABELS = ["", "Péssimo", "Ruim", "Regular", "Bom", "Excelente!"];

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const remaining = 3 - photos.length;
    const toAdd = files.slice(0, remaining);
    if (toAdd.length < files.length) toast.error("Máximo de 3 fotos permitidas.");
    setPhotos((prev) => [...prev, ...toAdd]);
    setPhotoPreviews((prev) => [...prev, ...toAdd.map((f) => URL.createObjectURL(f))]);
    if (e.target) e.target.value = "";
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) { toast.error("Selecione uma avaliação de 1 a 5 estrelas."); return; }
    setSubmitting(true);
    try {
      let uploadedUrls: string[] = [];
      if (photos.length > 0) {
        const formData = new FormData();
        photos.forEach((f) => formData.append("files", f));
        const uploadRes = await fetch("/api/reviews/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) { toast.error(uploadData.error ?? "Erro ao enviar fotos."); return; }
        uploadedUrls = uploadData.urls ?? [];
      }
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointment_id: appointment.id,
          rating,
          comment: comment.trim() || undefined,
          photos: uploadedUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? "Erro ao enviar avaliação."); return; }
      toast.success("Avaliação enviada! Obrigado 🌟");
      onSubmitted(data.review);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-t-3xl bg-white shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex justify-center pt-3">
          <div className="h-1 w-12 rounded-full bg-gray-200" />
        </div>
        <div className="px-5 pt-4 pb-8">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Avaliar serviço</h2>
              <p className="text-sm text-gray-400 mt-0.5">{appointment.store?.business_name}</p>
            </div>
            <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-orange-50 border border-orange-100 px-4 py-3 mb-6">
            <CalendarCheck className="h-4 w-4 text-secondary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-gray-800">{appointment.services?.name ?? "Serviço"}</p>
              <p className="text-xs text-gray-500">{formatDatePT(appointment.date)} · {appointment.start_time.slice(0, 5)}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3">Sua avaliação *</p>
              <div className="flex justify-center">
                <StarPicker value={rating} onChange={setRating} />
              </div>
              <p className="text-center text-sm font-semibold text-secondary mt-2 min-h-[1.25rem]">
                {rating > 0 ? LABELS[rating] : ""}
              </p>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                Comentário <span className="font-normal text-gray-400">(opcional)</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, MAX_REVIEW_COMMENT_LENGTH))}
                placeholder="Como foi sua experiência?"
                rows={3}
                className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary resize-none"
              />
              <p className="text-right text-xs text-gray-400 mt-1">{comment.length}/{MAX_REVIEW_COMMENT_LENGTH}</p>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Fotos <span className="font-normal text-gray-400">(opcional, máx. 3)</span>
              </p>
              <div className="flex gap-2 flex-wrap">
                {photoPreviews.map((url, i) => (
                  <div key={i} className="relative h-20 w-20 rounded-2xl overflow-hidden border border-gray-200">
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 right-1 h-5 w-5 flex items-center justify-center rounded-full bg-black/60 text-white">
                      <X size={10} />
                    </button>
                  </div>
                ))}
                {photos.length < 3 && (
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="h-20 w-20 flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 hover:border-secondary hover:text-secondary transition-colors">
                    <ImagePlus size={18} />
                    <span className="text-[10px]">Foto</span>
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
            </div>

            <button
              type="submit"
              disabled={submitting || rating === 0}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-secondary py-4 text-sm font-bold text-white hover:bg-secondary/90 disabled:opacity-50 transition-all active:scale-[0.98] shadow-md shadow-secondary/20"
            >
              {submitting ? <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> : <Upload className="h-4 w-4" />}
              {submitting ? "Enviando..." : "Enviar avaliação"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Review Display ───────────────────────────────────────────────────────────

function ReviewDisplay({ review }: { review: Review }) {
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  return (
    <div className="rounded-2xl bg-amber-50 border border-amber-100 p-3 space-y-2">
      <div className="flex items-center gap-2">
        <StarDisplay rating={review.rating} />
        <span className="text-xs text-gray-400">
          {new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(review.created_at))}
        </span>
      </div>
      {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
      {review.photos && review.photos.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {review.photos.map((url, i) => (
            <button key={i} onClick={() => setLightboxPhoto(url)} className="h-14 w-14 rounded-xl overflow-hidden border border-amber-200">
              <img src={url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {review.reply && (
        <div className="rounded-xl bg-white border border-amber-100 p-2.5">
          <p className="text-xs font-bold text-secondary mb-1">Resposta do profissional</p>
          <p className="text-sm text-gray-600">{review.reply}</p>
        </div>
      )}
      {lightboxPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setLightboxPhoto(null)}>
          <img src={lightboxPhoto} alt="" className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain" />
        </div>
      )}
    </div>
  );
}

// ─── Appointment Card ─────────────────────────────────────────────────────────

function AppointmentCard({
  appointment,
  onCancel,
  showCancelButton,
  review,
  onOpenReview,
}: {
  appointment: AppointmentWithDetails;
  onCancel?: (id: string) => void;
  showCancelButton?: boolean;
  review?: Review | null;
  onOpenReview?: (a: AppointmentWithDetails) => void;
}) {
  const professional = appointment.store;
  const service = appointment.services;
  const today = todayISO();
  const isPast = appointment.date < today;

  const topBarGradient: Record<string, string> = {
    pending:   "from-yellow-300 to-amber-300",
    confirmed: isPast ? "from-amber-400 to-orange-400" : "from-emerald-400 to-teal-400",
    completed: "from-blue-400 to-indigo-500",
    cancelled: "from-gray-300 to-gray-400",
  };
  const gradient = topBarGradient[appointment.status] ?? "from-gray-300 to-gray-400";

  return (
    <div className="rounded-3xl bg-white shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:border-gray-200 transition-all duration-200">
      <div className={`h-1.5 bg-gradient-to-r ${gradient}`} />
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-bold text-base bg-gradient-to-br ${gradient} text-white shadow-sm`}>
            {professional?.business_name ? getInitials(professional.business_name) : "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-base leading-tight truncate">
              {professional?.business_name ?? "Negócio"}
            </p>
            {service && <p className="text-sm text-gray-500 mt-0.5 truncate">{service.name}</p>}
          </div>
          <StatusBadge status={appointment.status} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-gray-500">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-secondary" />
            <span className="font-semibold text-gray-700">{formatDateShort(appointment.date)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-secondary" />
            <span>{appointment.start_time.slice(0, 5)}</span>
          </div>
          {service?.price_cents != null && (
            <span className="ml-auto font-bold text-secondary text-base">
              {formatCurrency(service.price_cents)}
            </span>
          )}
        </div>

        {(professional?.address || professional?.phone) && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {professional.address && (
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(professional.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-xl bg-gray-50 border border-gray-100 px-2.5 py-1.5 text-xs text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors max-w-[200px]"
              >
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{professional.address}</span>
              </a>
            )}
            {professional.phone && (
              <a
                href={`tel:${professional.phone}`}
                className="flex items-center gap-1.5 rounded-xl bg-gray-50 border border-gray-100 px-2.5 py-1.5 text-xs text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-colors"
              >
                <Phone className="h-3 w-3 shrink-0" />
                <span>{formatPhone(professional.phone)}</span>
              </a>
            )}
          </div>
        )}

        {appointment.status === "confirmed" && (
          <div className="mt-4 flex gap-2">
            {professional?.phone && (
              <a
                href={`tel:${professional.phone}`}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-100 py-2.5 px-3 text-xs font-bold text-emerald-600 hover:bg-emerald-100 transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                Ligar
              </a>
            )}
            {professional?.slug && (
              <Link
                href={`/${professional.slug}`}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-gray-200 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reagendar
              </Link>
            )}
            {showCancelButton && onCancel && (
              <button
                onClick={() => onCancel(appointment.id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-red-100 bg-red-50 py-2.5 text-xs font-bold text-red-500 hover:bg-red-100 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Cancelar
              </button>
            )}
          </div>
        )}

        {appointment.status === "completed" && (
          <div className="mt-4">
            {review ? (
              <ReviewDisplay review={review} />
            ) : (
              onOpenReview && (
                <button
                  onClick={() => onOpenReview(appointment)}
                  className="w-full flex items-center justify-between rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity shadow-md shadow-amber-200/50"
                >
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-white" />
                    Avaliar serviço
                  </div>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Upcoming Tab ─────────────────────────────────────────────────────────────

function UpcomingTab({ clientId }: { clientId: string }) {
  const [pending, setPending] = useState<AppointmentWithDetails[]>([]);
  const [confirmed, setConfirmed] = useState<AppointmentWithDetails[]>([]);
  const [completedPending, setCompletedPending] = useState<AppointmentWithDetails[]>([]);
  const [reviewModalAppt, setReviewModalAppt] = useState<AppointmentWithDetails | null>(null);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const today = todayISO();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all appointments (pending, confirmed, recently-completed)
      const res = await fetch("/api/client/appointments?status=all&limit=100");
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao carregar agendamentos.");
        return;
      }

      const all: AppointmentWithDetails[] = data.appointments ?? [];

      const pendingAppts = all
        .filter((a) => a.status === "pending")
        .sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time));

      const allConfirmed = all
        .filter((a) => a.status === "confirmed")
        .sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time));

      const recentCompleted = all.filter((a) => a.status === "completed").slice(0, 10);

      setPending(pendingAppts);
      setConfirmed(allConfirmed);

      if (recentCompleted.length > 0) {
        const ids = recentCompleted.map((a) => a.id).join(",");
        const reviewsRes = await fetch(`/api/client/reviews?appointment_ids=${ids}`);
        if (reviewsRes.ok) {
          const rd = await reviewsRes.json();
          const reviewMap: Record<string, Review> = {};
          (rd.reviews as Review[]).forEach((r) => { reviewMap[r.appointment_id] = r; });
          setReviews(reviewMap);
          setCompletedPending(recentCompleted.filter((a) => !reviewMap[a.id]));
        } else {
          setCompletedPending(recentCompleted);
        }
      } else {
        setCompletedPending([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData, clientId]);

  async function handleCancel() {
    if (!cancelId) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/client/appointments/${cancelId}/cancel`, { method: "PATCH" });
      const data = await res.json();
      if (res.ok) { toast.success("Agendamento cancelado."); setCancelId(null); fetchData(); }
      else toast.error(data.error || "Erro ao cancelar.");
    } finally { setCancelling(false); }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <div key={i} className="h-36 rounded-3xl bg-gray-100 animate-pulse" />)}
      </div>
    );
  }

  const isEmpty = pending.length === 0 && confirmed.length === 0 && completedPending.length === 0;

  return (
    <>
      <div className="space-y-6">
        {completedPending.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                Avaliar serviços concluídos
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {completedPending.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  review={reviews[appt.id] ?? null}
                  onOpenReview={setReviewModalAppt}
                />
              ))}
            </div>
          </section>
        )}

        {pending.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse" />
              <p className="text-xs font-bold text-yellow-600 uppercase tracking-wider">
                Aguardando confirmação
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {pending.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  onCancel={setCancelId}
                  showCancelButton
                />
              ))}
            </div>
          </section>
        )}

        {confirmed.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 rounded-full bg-emerald-400" />
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                Agendamentos confirmados
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {confirmed.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  onCancel={setCancelId}
                  showCancelButton={appt.date >= today}
                />
              ))}
            </div>
          </section>
        )}

        {isEmpty && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gray-100 mb-5">
              <Calendar className="h-12 w-12 text-gray-300" />
            </div>
            <p className="font-bold text-gray-700 text-lg">Nenhum agendamento</p>
            <p className="text-sm text-gray-400 mt-1.5">Agende um serviço para começar</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancelar agendamento"
        description="Tem certeza que deseja cancelar este agendamento?"
        confirmText="Sim, cancelar"
        cancelText="Não, manter"
        variant="danger"
        isLoading={cancelling}
      />

      {reviewModalAppt && (
        <ReviewModal
          appointment={reviewModalAppt}
          onClose={() => setReviewModalAppt(null)}
          onSubmitted={() => { setReviewModalAppt(null); fetchData(); }}
        />
      )}
    </>
  );
}

// ─── History Tab ──────────────────────────────────────────────────────────────

function HistoryTab({
  initialReviewAppointmentId,
  onReviewModalClosed,
}: {
  initialReviewAppointmentId?: string | null;
  onReviewModalClosed?: () => void;
}) {
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "cancelled">("all");
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = 10;
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [reviewModalAppt, setReviewModalAppt] = useState<AppointmentWithDetails | null>(null);
  const initialOpenDone = useRef(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      // "all" → past (completed + cancelled); specific filter → that status
      const apiStatus = statusFilter === "all" ? "past" : statusFilter;
      const params = new URLSearchParams({ status: apiStatus, limit: String(limit), offset: String(offset) });
      const res = await fetch(`/api/client/appointments?${params}`);
      const data = await res.json();
      if (res.ok) {
        const appts: AppointmentWithDetails[] = data.appointments ?? [];
        setAppointments(appts);
        setTotal(data.total ?? 0);
        const completedIds = appts.filter((a) => a.status === "completed").map((a) => a.id);
        if (completedIds.length > 0) {
          const rRes = await fetch(`/api/client/reviews?appointment_ids=${completedIds.join(",")}`);
          if (rRes.ok) {
            const rd = await rRes.json();
            const map: Record<string, Review> = {};
            (rd.reviews as Review[])?.forEach((r) => { map[r.appointment_id] = r; });
            setReviews((prev) => ({ ...prev, ...map }));
          }
        }
      }
    } finally { setLoading(false); }
  }, [statusFilter, offset]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  useEffect(() => {
    if (initialReviewAppointmentId && !initialOpenDone.current && appointments.length > 0) {
      const appt = appointments.find((a) => a.id === initialReviewAppointmentId && a.status === "completed");
      if (appt && !reviews[appt.id]) { setReviewModalAppt(appt); initialOpenDone.current = true; }
    }
  }, [appointments, reviews, initialReviewAppointmentId]);

  const filters: { value: typeof statusFilter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "completed", label: "Concluídos" },
    { value: "cancelled", label: "Cancelados" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => { setStatusFilter(f.value); setOffset(0); }}
            className={`rounded-2xl px-4 py-2 text-xs font-bold transition-colors ${statusFilter === f.value ? "bg-secondary text-white shadow-sm" : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-36 rounded-3xl bg-gray-100 animate-pulse" />)}</div>
      ) : appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gray-100 mb-4">
            <History className="h-10 w-10 text-gray-300" />
          </div>
          <p className="font-bold text-gray-600">Nenhum histórico</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {appointments.map((appt) => (
            <AppointmentCard key={appt.id} appointment={appt} review={reviews[appt.id] ?? null} onOpenReview={setReviewModalAppt} />
          ))}
        </div>
      )}

      {total > limit && (
        <div className="flex items-center justify-between pt-1">
          <button onClick={() => setOffset(Math.max(0, offset - limit))} disabled={offset === 0} className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-600 disabled:opacity-40 hover:bg-gray-50">← Anterior</button>
          <span className="text-xs text-gray-400">{offset + 1}–{Math.min(offset + limit, total)} de {total}</span>
          <button onClick={() => setOffset(offset + limit)} disabled={offset + limit >= total} className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-600 disabled:opacity-40 hover:bg-gray-50">Próximo →</button>
        </div>
      )}

      {reviewModalAppt && (
        <ReviewModal
          appointment={reviewModalAppt}
          onClose={() => { setReviewModalAppt(null); onReviewModalClosed?.(); }}
          onSubmitted={(review) => { setReviews((prev) => ({ ...prev, [review.appointment_id]: review })); }}
        />
      )}
    </div>
  );
}

// ─── Complete Profile Modal ───────────────────────────────────────────────────

function CompleteProfileModal({ client, onCompleted }: { client: Client; onCompleted: (c: Client) => void }) {
  const [form, setForm] = useState({
    phone: client.phone ?? "",
    gender: client.gender ?? "",
    birth_date: client.birth_date ?? "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.phone.trim()) { toast.error("Informe seu telefone."); return; }
    if (!form.gender) { toast.error("Selecione seu gênero."); return; }
    if (!form.birth_date) { toast.error("Informe sua data de nascimento."); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/client/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: form.phone.trim(),
          gender: form.gender,
          birth_date: form.birth_date,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Perfil completo!");
        onCompleted(data.client);
      } else {
        toast.error(data.error || "Erro ao salvar.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/10">
            <UserCheck className="h-6 w-6 text-secondary" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-gray-900 leading-tight">Complete seu perfil</h2>
            <p className="text-sm text-gray-400">Precisamos de mais algumas informações</p>
          </div>
        </div>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Telefone <span className="text-red-500">*</span></label>
            <input
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="(11) 99999-9999"
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Gênero <span className="text-red-500">*</span></label>
            <select
              value={form.gender}
              onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary bg-white"
            >
              <option value="">Selecione...</option>
              <option value="male">Masculino</option>
              <option value="female">Feminino</option>
              <option value="other">Outro</option>
              <option value="prefer_not_to_say">Prefiro não dizer</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Data de nascimento <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={form.birth_date}
              onChange={(e) => setForm((p) => ({ ...p, birth_date: e.target.value }))}
              max={new Date().toISOString().split("T")[0]}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-secondary py-3 text-sm font-bold text-white hover:bg-secondary/90 disabled:opacity-60 transition-colors shadow-sm mt-1"
          >
            {saving ? "Salvando..." : "Salvar e continuar"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────────────────────

function ProfileTab({ client, onUpdated }: { client: Client; onUpdated: (c: Client) => void }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: client.name,
    phone: client.phone ?? "",
    gender: client.gender ?? "",
    birth_date: client.birth_date ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) { toast.error("O nome deve ter pelo menos 2 caracteres."); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/client/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone || null,
          gender: form.gender || null,
          birth_date: form.birth_date || null,
        }),
      });
      const data = await res.json();
      if (res.ok) { toast.success("Dados atualizados!"); onUpdated(data.client); }
      else toast.error(data.error || "Erro ao salvar.");
    } finally { setSaving(false); }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const res = await fetch("/api/client/account", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) { toast.success("Conta excluída."); router.push("/"); }
      else toast.error(data.error || "Erro ao excluir conta.");
    } finally { setDeleting(false); }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-to-br from-secondary/10 to-orange-50 border border-secondary/10 p-5 flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-orange-400 text-white font-bold text-2xl shadow-md shadow-secondary/20">
          {client.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-gray-900 text-lg">{client.name}</p>
          <p className="text-sm text-gray-500">{client.email}</p>
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-gray-100 shadow-sm p-5">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Dados pessoais</p>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Nome completo</label>
            <input name="name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Telefone</label>
            <input name="phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="(11) 99999-9999" className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Gênero</label>
            <select value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary bg-white">
              <option value="">Selecione...</option>
              <option value="male">Masculino</option>
              <option value="female">Feminino</option>
              <option value="other">Outro</option>
              <option value="prefer_not_to_say">Prefiro não dizer</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Data de nascimento</label>
            <input type="date" value={form.birth_date} onChange={(e) => setForm((p) => ({ ...p, birth_date: e.target.value }))} max={new Date().toISOString().split("T")[0]} className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">E-mail</label>
            <input value={client.email} disabled className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-400 cursor-not-allowed" />
          </div>
          <button type="submit" disabled={saving} className="w-full rounded-2xl bg-secondary py-3 text-sm font-bold text-white hover:bg-secondary/90 disabled:opacity-60 transition-colors shadow-sm">
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </div>

      <div className="rounded-3xl bg-white border border-red-100 shadow-sm p-5">
        <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-3">Zona de perigo</p>
        <button onClick={() => setDeleteDialogOpen(true)} className="w-full flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-500 hover:bg-red-100 transition-colors">
          <Trash2 className="h-4 w-4" />
          Excluir minha conta
        </button>
        <p className="text-xs text-gray-400 mt-2 text-center">Esta ação é irreversível.</p>
      </div>

      {deleteDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteDialogOpen(false)} />
          <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h2 className="font-bold text-xl text-gray-900 mb-2">Excluir conta</h2>
            <p className="text-sm text-gray-500 mb-4">Para confirmar, digite <strong className="text-red-500">EXCLUIR</strong> abaixo.</p>
            <input type="text" value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder="EXCLUIR" className="mb-4 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" />
            <div className="flex gap-3">
              <button onClick={() => setDeleteDialogOpen(false)} disabled={deleting} className="flex-1 rounded-2xl border border-gray-200 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-60">Cancelar</button>
              <button onClick={handleDeleteAccount} disabled={deleteConfirmText !== "EXCLUIR" || deleting} className="flex-1 rounded-2xl bg-red-500 py-3 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50">
                {deleting ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ─── Reviews Tab ──────────────────────────────────────────────────────────────

function ReviewsTab() {
  const [reviews, setReviews] = useState<{ id: string; rating: number; comment?: string; created_at: string; appointment_id: string; business_name?: string; service_name?: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/appointments?status=completed&limit=100")
      .then((r) => r.json())
      .then(async (data) => {
        const appts: { id: string; services: { name: string } | null; store: { name: string; business_name: string } | null }[] = data.appointments ?? [];
        if (appts.length === 0) { setLoading(false); return; }
        const ids = appts.map((a) => a.id).join(",");
        const rRes = await fetch(`/api/client/reviews?appointment_ids=${ids}`);
        const rData = await rRes.json();
        const raw: { id: string; rating: number; comment?: string; created_at: string; appointment_id: string }[] = rData.reviews ?? [];
        const map = new Map(appts.map((a) => [a.id, a]));
        const enriched = raw.map((r) => ({ ...r, business_name: map.get(r.appointment_id)?.store?.business_name, service_name: map.get(r.appointment_id)?.services?.name }));
        enriched.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setReviews(enriched);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-3xl bg-gray-100 animate-pulse" />)}</div>;

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-amber-50 mb-5">
          <Star className="h-12 w-12 text-amber-300" />
        </div>
        <p className="font-bold text-gray-700 text-lg">Nenhuma avaliação ainda</p>
        <p className="text-sm text-gray-400 mt-1.5">Avalie seus serviços concluídos</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {reviews.map((review) => (
        <div key={review.id} className="rounded-3xl bg-white border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="font-bold text-gray-900">{review.business_name ?? "Negócio"}</p>
              {review.service_name && <p className="text-sm text-gray-500">{review.service_name}</p>}
            </div>
            <span className="text-xs text-gray-400 shrink-0">{new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(review.created_at))}</span>
          </div>
          <StarDisplay rating={review.rating} size={18} />
          {review.comment && <p className="text-sm text-gray-600 mt-2">{review.comment}</p>}
        </div>
      ))}
    </div>
  );
}

// ─── Recent Stores Tab ────────────────────────────────────────────────────────

function RecentStoresTab() {
  const [professionals, setProfessionals] = useState<{ id: string; name: string; business_name: string; slug: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecentStores = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/client/appointments?status=all&limit=100");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível carregar as lojas recentes.");
        setProfessionals([]);
        return;
      }

      const appts: {
        store: { id: string; name: string; business_name: string; slug: string } | null;
        professionals?: { id: string; name: string; business_name: string; slug: string } | null;
      }[] = data.appointments ?? [];
      const seen = new Map<string, { id: string; name: string; business_name: string; slug: string }>();
      for (const appt of appts) {
        const p = appt.store ?? appt.professionals ?? null;
        if (p && !seen.has(p.id)) seen.set(p.id, p);
      }
      setProfessionals(Array.from(seen.values()).slice(0, 5));
    } catch {
      setError("Não foi possível carregar as lojas recentes.");
      setProfessionals([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentStores();
  }, [fetchRecentStores]);

  if (loading) return <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-20 rounded-3xl bg-gray-100 animate-pulse" />)}</div>;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-red-50 mb-5">
          <Building2 className="h-12 w-12 text-red-300" />
        </div>
        <p className="font-bold text-gray-700 text-lg">Erro ao carregar lojas recentes</p>
        <p className="text-sm text-gray-400 mt-1.5">{error}</p>
        <button
          type="button"
          onClick={fetchRecentStores}
          className="mt-4 rounded-2xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (professionals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gray-100 mb-5">
          <Building2 className="h-12 w-12 text-gray-300" />
        </div>
        <p className="font-bold text-gray-700 text-lg">Nenhuma loja recente</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {professionals.map((prof) => (
        <div key={prof.id} className="rounded-3xl bg-white border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary font-bold">{getInitials(prof.business_name)}</div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 truncate">{prof.business_name}</p>
            <p className="text-xs text-gray-500 truncate">{prof.name}</p>
          </div>
          <Link href={`/${prof.slug}`} className="shrink-0 flex items-center gap-1 rounded-2xl bg-secondary/10 px-3 py-2 text-xs font-bold text-secondary hover:bg-secondary/20 transition-colors">
            Agendar <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      ))}
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

function ClientDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>("upcoming");
  const reviewAppointmentId = searchParams.get("review");

  useEffect(() => { if (reviewAppointmentId) setActiveTab("history"); }, [reviewAppointmentId]);

  const fetchProfile = useCallback(() => {
    setProfileError(false);
    setLoading(true);
    fetch("/api/client/profile")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/client/login");
          return;
        }
        if (!r.ok) {
          setProfileError(true);
          return;
        }
        const d = await r.json();
        setClient(d.client);
      })
      .catch(() => setProfileError(true))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/client/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Zap className="h-8 w-8 text-secondary animate-pulse" />
      </div>
    );
  }
  if (profileError) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <p className="text-gray-600">Não foi possível carregar seu perfil. Tente novamente.</p>
        <button
          onClick={fetchProfile}
          className="flex items-center gap-2 rounded-xl bg-secondary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary/90"
        >
          <RefreshCw className="h-4 w-4" />
          Tentar novamente
        </button>
      </div>
    );
  }
  if (!client) return null;

  const profileIncomplete = !client.phone || !client.gender || !client.birth_date;

  const tabs: { id: DashboardTab; label: string; icon: JSX.Element }[] = [
    { id: "upcoming",  label: "Início",     icon: <CalendarCheck className="h-5 w-5" /> },
    { id: "history",   label: "Histórico",  icon: <History className="h-5 w-5" /> },
    { id: "reviews",   label: "Avaliações", icon: <Star className="h-5 w-5" /> },
    { id: "recent",    label: "Lojas",      icon: <Building2 className="h-5 w-5" /> },
    { id: "profile",   label: "Perfil",     icon: <User className="h-5 w-5" /> },
  ];

  const tabTitles: Record<DashboardTab, string> = {
    upcoming: "Meus agendamentos",
    history:  "Histórico",
    reviews:  "Avaliações",
    recent:   "Lojas recentes",
    profile:  "Meu perfil",
  };

  return (
    <div className="min-h-screen bg-gray-50 md:flex">

      {/* ── Complete Profile Modal ── */}
      {profileIncomplete && (
        <CompleteProfileModal client={client} onCompleted={setClient} />
      )}

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:min-h-screen md:bg-white md:border-r md:border-gray-100 md:shadow-sm md:sticky md:top-0 md:h-screen md:shrink-0">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
              <Zap className="h-4.5 w-4.5 text-secondary" />
            </div>
            <span className="font-heading font-bold text-gray-900 text-lg">Bokkai</span>
          </Link>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-teal-600 text-white font-bold text-base shadow-sm">
              {client.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-gray-900 truncate">{client.name.split(" ")[0]}</p>
              <p className="text-xs text-gray-400 truncate">{client.email}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                activeTab === tab.id
                  ? "bg-secondary text-white shadow-md shadow-secondary/25"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Mobile header */}
        <header className="md:hidden sticky top-0 z-20 bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="text-xs text-gray-400 font-medium">Bem-vindo</p>
              <p className="font-bold text-gray-900 text-base leading-tight">{client.name.split(" ")[0]}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-secondary/10">
                  <Zap className="h-3.5 w-3.5 text-secondary" />
                </div>
                <span className="font-heading font-bold text-gray-800 text-sm">Bokkai</span>
              </Link>
              <button
                onClick={handleLogout}
                className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Desktop page header */}
        <div className="hidden md:flex items-center justify-between px-8 pt-8 pb-2">
          <div>
            <p className="text-sm text-gray-400">Bem-vindo de volta,</p>
            <h1 className="font-bold text-2xl text-gray-900">{tabTitles[activeTab]}</h1>
          </div>
        </div>

        {/* Content */}
        <main className="flex-1 px-4 md:px-8 pt-5 pb-28 md:pb-10">
          <FadeIn key={activeTab}>
            <h2 className="md:hidden font-bold text-gray-900 text-xl mb-5">{tabTitles[activeTab]}</h2>
            {activeTab === "upcoming"  && <UpcomingTab clientId={client.id} />}
            {activeTab === "history"   && <HistoryTab initialReviewAppointmentId={reviewAppointmentId} onReviewModalClosed={() => router.replace("/client/dashboard")} />}
            {activeTab === "reviews"   && <ReviewsTab />}
            {activeTab === "recent"    && <RecentStoresTab />}
            {activeTab === "profile"   && <ProfileTab client={client} onUpdated={setClient} />}
          </FadeIn>
        </main>
      </div>

      {/* ── Mobile bottom navigation ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 shadow-[0_-4px_24px_rgba(0,0,0,0.07)]">
        <div className="flex max-w-lg mx-auto px-2 py-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-1 flex-col items-center gap-1 py-2 transition-colors"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-2xl transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-secondary text-white shadow-lg shadow-secondary/30 scale-110"
                  : "text-gray-400"
              }`}>
                {tab.icon}
              </div>
              <span className={`text-[10px] font-bold leading-none ${activeTab === tab.id ? "text-secondary" : "text-gray-400"}`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default function ClientDashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Zap className="h-8 w-8 text-secondary animate-pulse" />
      </div>
    }>
      <ClientDashboardContent />
    </Suspense>
  );
}
