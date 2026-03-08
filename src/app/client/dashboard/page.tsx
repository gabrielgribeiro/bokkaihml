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
  MessageCircle,
  X,
  Clock,
  ChevronRight,
  Phone,
  Mail,
  Trash2,
  Star,
  Upload,
  ImagePlus,
} from "lucide-react";
import { FadeIn, ConfirmDialog } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";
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
  professionals: {
    id: string;
    name: string;
    business_name: string;
    slug: string;
    phone?: string;
    address?: string;
  } | null;
}

type DashboardTab = "upcoming" | "history" | "reviews" | "recent" | "profile";

const MAX_REVIEW_COMMENT_LENGTH = 500;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDatePT(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function StatusBadge({ status }: { status: AppointmentWithDetails["status"] }) {
  const config = {
    confirmed: { label: "Confirmado", className: "bg-green-100 text-green-700" },
    completed: { label: "Concluído", className: "bg-blue-100 text-blue-700" },
    cancelled: { label: "Cancelado", className: "bg-red-100 text-red-700" },
  };
  const { label, className } = config[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}

// ─── Components ───────────────────────────────────────────────────────────────

// ─── Star Picker ──────────────────────────────────────────────────────────────

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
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
            size={32}
            className={
              s <= (hovered || value)
                ? "text-amber-400 fill-amber-400"
                : "text-gray-300"
            }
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
          className={s <= rating ? "text-amber-400 fill-amber-400" : "text-gray-300"}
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

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const remaining = 3 - photos.length;
    const toAdd = files.slice(0, remaining);
    if (toAdd.length < files.length) {
      toast.error("Máximo de 3 fotos permitidas.");
    }
    setPhotos((prev) => [...prev, ...toAdd]);
    setPhotoPreviews((prev) => [
      ...prev,
      ...toAdd.map((f) => URL.createObjectURL(f)),
    ]);
    // Reset input so same file can be selected again
    if (e.target) e.target.value = "";
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Selecione uma avaliação de 1 a 5 estrelas.");
      return;
    }
    setSubmitting(true);
    try {
      let uploadedUrls: string[] = [];
      if (photos.length > 0) {
        const formData = new FormData();
        photos.forEach((f) => formData.append("files", f));
        const uploadRes = await fetch("/api/reviews/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          toast.error(uploadData.error ?? "Erro ao enviar fotos.");
          return;
        }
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
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao enviar avaliação.");
        return;
      }
      toast.success("Avaliação enviada! Obrigado pelo feedback 🌟");
      onSubmitted(data.review);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-lg mx-auto rounded-t-2xl sm:rounded-2xl bg-white p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Avaliar serviço
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Service info */}
        <div className="rounded-xl bg-gray-50 px-3 py-2.5 mb-4">
          <p className="text-sm font-medium text-foreground">
            {appointment.services?.name ?? "Serviço"}
          </p>
          <p className="text-xs text-gray-500">
            {appointment.professionals?.business_name} · {formatDatePT(appointment.date)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Star rating */}
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">Sua nota *</p>
            <StarPicker value={rating} onChange={setRating} />
            {rating > 0 && (
              <p className="text-xs text-gray-400">
                {["", "Ruim", "Regular", "Bom", "Muito bom", "Excelente!"][rating]}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Comentário <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, MAX_REVIEW_COMMENT_LENGTH))}
              placeholder="Conte como foi sua experiência..."
              rows={3}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary resize-none"
            />
            <p className="text-right text-xs text-gray-400">{comment.length}/{MAX_REVIEW_COMMENT_LENGTH}</p>
          </div>

          {/* Photo upload */}
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">
              Fotos do resultado <span className="text-gray-400 font-normal">(opcional, máx. 3)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {photoPreviews.map((url, i) => (
                <div key={i} className="relative h-20 w-20 rounded-xl overflow-hidden border border-gray-200">
                  <img src={url} alt={`Preview ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
              {photos.length < 3 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-secondary hover:text-secondary transition-colors"
                >
                  <ImagePlus size={20} />
                  <span className="text-[10px]">Adicionar</span>
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <button
            type="submit"
            disabled={submitting || rating === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-3 text-sm font-semibold text-white hover:bg-secondary/90 disabled:opacity-60 transition-all active:scale-[0.98]"
          >
            {submitting ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Enviando...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Enviar avaliação
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Review Display ───────────────────────────────────────────────────────────

function ReviewDisplay({ review }: { review: Review }) {
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  return (
    <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 space-y-2">
      <div className="flex items-center gap-2">
        <StarDisplay rating={review.rating} />
        <span className="text-xs text-gray-400">
          {new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(review.created_at))}
        </span>
      </div>
      {review.comment && (
        <p className="text-sm text-gray-600">{review.comment}</p>
      )}
      {review.photos && review.photos.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {review.photos.map((url, i) => (
            <button
              key={i}
              onClick={() => setLightboxPhoto(url)}
              className="h-14 w-14 rounded-lg overflow-hidden border border-amber-200 hover:opacity-90 transition-opacity"
            >
              <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {review.reply && (
        <div className="rounded-lg bg-white border border-amber-100 p-2.5">
          <p className="text-xs font-semibold text-secondary mb-1">Resposta do profissional</p>
          <p className="text-sm text-gray-600">{review.reply}</p>
        </div>
      )}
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
    </div>
  );
}

function AppointmentCard({
  appointment,
  onCancel,
  showCancelButton,
  review,
  onOpenReview,
}: {
  appointment: AppointmentWithDetails;
  onCancel: (id: string) => void;
  showCancelButton: boolean;
  review?: Review | null;
  onOpenReview?: (appointment: AppointmentWithDetails) => void;
}) {
  const professional = appointment.professionals;
  const service = appointment.services;

  const whatsappUrl =
    professional?.phone
      ? `https://wa.me/${professional.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
          `Olá! Gostaria de falar sobre meu agendamento em ${formatDatePT(appointment.date)} às ${appointment.start_time.slice(0, 5)}.`
        )}`
      : null;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-foreground text-sm">
            {professional?.business_name ?? "Negócio"}
          </p>
          <p className="text-xs text-gray-500">{professional?.name}</p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="space-y-1.5 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <Calendar className="h-4 w-4 shrink-0 text-secondary" />
          <span>{formatDatePT(appointment.date)}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Clock className="h-4 w-4 shrink-0 text-secondary" />
          <span>
            {appointment.start_time.slice(0, 5)} –{" "}
            {appointment.end_time.slice(0, 5)}
          </span>
        </div>
        {service && (
          <div className="flex items-center justify-between">
            <span className="text-gray-600">{service.name}</span>
            <span className="font-semibold text-secondary">
              {formatCurrency(service.price_cents)}
            </span>
          </div>
        )}
      </div>

      {appointment.status === "confirmed" && (
        <div className="flex gap-2 pt-1">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          )}
          {professional?.slug && (
            <Link
              href={`/${professional.slug}`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
              Reagendar
            </Link>
          )}
          {showCancelButton && (
            <button
              onClick={() => onCancel(appointment.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              Cancelar
            </button>
          )}
        </div>
      )}

      {appointment.status === "completed" && (
        <div className="pt-1">
          {review ? (
            <ReviewDisplay review={review} />
          ) : (
            onOpenReview && (
              <button
                onClick={() => onOpenReview(appointment)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 py-2 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                Avaliar serviço
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

function UpcomingTab({ clientId }: { clientId: string }) {
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchUpcoming = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/appointments?status=upcoming");
      const data = await res.json();
      if (res.ok) setAppointments(data.appointments ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUpcoming();
  }, [fetchUpcoming, clientId]);

  async function handleCancel() {
    if (!cancelId) return;
    setCancelling(true);
    try {
      const res = await fetch(
        `/api/client/appointments/${cancelId}/cancel`,
        { method: "PATCH" }
      );
      const data = await res.json();
      if (res.ok) {
        toast.success("Agendamento cancelado.");
        setCancelId(null);
        fetchUpcoming();
      } else {
        toast.error(data.error || "Erro ao cancelar agendamento.");
      }
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-32 rounded-xl bg-gray-100 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center">
        <Calendar className="mx-auto mb-3 h-10 w-10 text-gray-300" />
        <p className="font-medium text-gray-600">Nenhum agendamento futuro</p>
        <p className="mt-1 text-sm text-gray-400">
          Que tal agendar um serviço?
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {appointments.map((appt) => (
          <AppointmentCard
            key={appt.id}
            appointment={appt}
            onCancel={setCancelId}
            showCancelButton
          />
        ))}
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
    </>
  );
}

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
      const params = new URLSearchParams({
        status: statusFilter === "all" ? "all" : statusFilter,
        limit: String(limit),
        offset: String(offset),
      });
      // For history, exclude upcoming confirmed
      const res = await fetch(`/api/client/appointments?${params}`);
      const data = await res.json();
      if (res.ok) {
        const appts: AppointmentWithDetails[] = data.appointments ?? [];
        setAppointments(appts);
        setTotal(data.total ?? 0);

        // Fetch existing reviews for completed appointments
        const completedIds = appts
          .filter((a) => a.status === "completed")
          .map((a) => a.id);
        if (completedIds.length > 0) {
          const reviewsRes = await fetch(
            `/api/client/reviews?appointment_ids=${completedIds.join(",")}`
          );
          if (reviewsRes.ok) {
            const reviewsData = await reviewsRes.json();
            const reviewMap: Record<string, Review> = {};
            (reviewsData.reviews as Review[])?.forEach((r) => {
              reviewMap[r.appointment_id] = r;
            });
            setReviews((prev) => ({ ...prev, ...reviewMap }));
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, offset]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Auto-open review modal for the appointment from ?review= query param
  useEffect(() => {
    if (
      initialReviewAppointmentId &&
      !initialOpenDone.current &&
      appointments.length > 0
    ) {
      const appt = appointments.find(
        (a) => a.id === initialReviewAppointmentId && a.status === "completed"
      );
      if (appt && !reviews[appt.id]) {
        setReviewModalAppt(appt);
        initialOpenDone.current = true;
      }
    }
  }, [appointments, reviews, initialReviewAppointmentId]);

  function handleFilterChange(f: typeof statusFilter) {
    setStatusFilter(f);
    setOffset(0);
  }

  const filters: { value: typeof statusFilter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "completed", label: "Concluídos" },
    { value: "cancelled", label: "Cancelados" },
  ];

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => handleFilterChange(f.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              statusFilter === f.value
                ? "bg-secondary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center">
          <History className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="font-medium text-gray-600">Nenhum histórico encontrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.id}
              appointment={appt}
              onCancel={() => {}}
              showCancelButton={false}
              review={reviews[appt.id] ?? null}
              onOpenReview={setReviewModalAppt}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setOffset(Math.max(0, offset - limit))}
            disabled={offset === 0}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 disabled:opacity-40 hover:bg-gray-50"
          >
            ← Anterior
          </button>
          <span className="text-xs text-gray-500">
            {offset + 1}–{Math.min(offset + limit, total)} de {total}
          </span>
          <button
            onClick={() => setOffset(offset + limit)}
            disabled={offset + limit >= total}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 disabled:opacity-40 hover:bg-gray-50"
          >
            Próximo →
          </button>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalAppt && (
        <ReviewModal
          appointment={reviewModalAppt}
          onClose={() => {
            setReviewModalAppt(null);
            onReviewModalClosed?.();
          }}
          onSubmitted={(review) => {
            setReviews((prev) => ({ ...prev, [review.appointment_id]: review }));
          }}
        />
      )}
    </div>
  );
}

function ProfileTab({ client, onUpdated }: { client: Client; onUpdated: (c: Client) => void }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: client.name,
    phone: client.phone ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) {
      toast.error("O nome deve ter pelo menos 2 caracteres.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/client/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Dados atualizados com sucesso.");
        onUpdated(data.client);
      } else {
        toast.error(data.error || "Erro ao salvar dados.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const res = await fetch("/api/client/account", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        toast.success("Conta excluída com sucesso.");
        router.push("/");
        router.refresh();
      } else {
        toast.error(data.error || "Erro ao excluir conta.");
      }
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="profile-name" className="text-sm font-medium text-foreground">
            Nome completo
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <User className="h-4 w-4" />
            </div>
            <input
              id="profile-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Seu nome"
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="profile-email" className="text-sm font-medium text-foreground">
            E-mail
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Mail className="h-4 w-4" />
            </div>
            <input
              id="profile-email"
              type="email"
              value={client.email}
              disabled
              className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-3 py-2 text-sm text-gray-400 cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-gray-400">O e-mail não pode ser alterado.</p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="profile-phone" className="text-sm font-medium text-foreground">
            Telefone / WhatsApp{" "}
            <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Phone className="h-4 w-4" />
            </div>
            <input
              id="profile-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="(11) 99999-9999"
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-foreground transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-white hover:bg-secondary/90 disabled:opacity-60 transition-all active:scale-[0.98]"
        >
          {saving ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Salvando...
            </>
          ) : (
            "Salvar alterações"
          )}
        </button>
      </form>

      <div className="border-t border-gray-100 pt-6">
        <h3 className="mb-3 text-sm font-semibold text-red-600">Zona de perigo</h3>
        <button
          onClick={() => setDeleteDialogOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Excluir minha conta
        </button>
        <p className="mt-1.5 text-xs text-gray-400">
          Esta ação é irreversível. Todos os seus dados serão apagados permanentemente.
        </p>
      </div>

      {/* Delete confirmation dialog */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDeleteDialogOpen(false)}
          />
          <div className="relative z-10 mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
              Excluir conta
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Tem certeza? Todos os seus dados serão apagados permanentemente.
              Para confirmar, digite <strong>EXCLUIR</strong> abaixo.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Digite EXCLUIR para confirmar"
              className="mb-4 h-10 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-400"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteDialogOpen(false)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== "EXCLUIR" || deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Excluindo...
                  </>
                ) : (
                  "Excluir conta"
                )}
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
  const [reviews, setReviews] = useState<
    {
      id: string;
      rating: number;
      comment?: string;
      created_at: string;
      appointment_id: string;
      professional_name?: string;
      business_name?: string;
      service_name?: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all completed appointments to get appointment_ids, then fetch reviews
    fetch("/api/client/appointments?status=completed&limit=100")
      .then((r) => r.json())
      .then(async (data) => {
        const appts: {
          id: string;
          date: string;
          services: { name: string } | null;
          professionals: { name: string; business_name: string } | null;
        }[] = data.appointments ?? [];

        if (appts.length === 0) {
          setLoading(false);
          return;
        }

        const ids = appts.map((a) => a.id).join(",");
        const reviewsRes = await fetch(
          `/api/client/reviews?appointment_ids=${ids}`
        );
        const reviewsData = await reviewsRes.json();
        const rawReviews: {
          id: string;
          rating: number;
          comment?: string;
          created_at: string;
          appointment_id: string;
        }[] = reviewsData.reviews ?? [];

        const apptMap = new Map(appts.map((a) => [a.id, a]));
        const enriched = rawReviews.map((r) => {
          const appt = apptMap.get(r.appointment_id);
          return {
            ...r,
            professional_name: appt?.professionals?.name,
            business_name: appt?.professionals?.business_name,
            service_name: appt?.services?.name,
          };
        });
        enriched.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setReviews(enriched);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center">
        <Star className="mx-auto mb-3 h-10 w-10 text-gray-300" />
        <p className="font-medium text-gray-600">Nenhuma avaliação ainda</p>
        <p className="mt-1 text-sm text-gray-400">
          Suas avaliações aparecerão aqui após concluir um serviço.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((review) => (
        <div
          key={review.id}
          className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-sm text-foreground">
                {review.business_name ?? "Negócio"}
              </p>
              {review.service_name && (
                <p className="text-xs text-gray-500">{review.service_name}</p>
              )}
            </div>
            <span className="text-xs text-gray-400">
              {new Intl.DateTimeFormat("pt-BR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }).format(new Date(review.created_at))}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={14}
                className={
                  s <= review.rating
                    ? "text-amber-400 fill-amber-400"
                    : "text-gray-300"
                }
              />
            ))}
          </div>
          {review.comment && (
            <p className="text-sm text-gray-600">{review.comment}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Recent Stores Tab ────────────────────────────────────────────────────────

function RecentStoresTab() {
  const [professionals, setProfessionals] = useState<
    {
      id: string;
      name: string;
      business_name: string;
      slug: string;
      lastDate: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/appointments?status=completed&limit=20")
      .then((r) => r.json())
      .then((data) => {
        const appts: {
          date: string;
          professionals: {
            id: string;
            name: string;
            business_name: string;
            slug: string;
          } | null;
        }[] = data.appointments ?? [];

        const seen = new Map<
          string,
          { id: string; name: string; business_name: string; slug: string; lastDate: string }
        >();
        for (const appt of appts) {
          const p = appt.professionals;
          if (!p) continue;
          if (!seen.has(p.id)) {
            seen.set(p.id, { ...p, lastDate: appt.date });
          }
        }
        setProfessionals(Array.from(seen.values()).slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (professionals.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center">
        <ChevronRight className="mx-auto mb-3 h-10 w-10 text-gray-300" />
        <p className="font-medium text-gray-600">Nenhuma loja recente</p>
        <p className="mt-1 text-sm text-gray-400">
          As lojas onde você agendou aparecerão aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {professionals.map((prof) => (
        <div
          key={prof.id}
          className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
        >
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">
              {prof.business_name}
            </p>
            <p className="text-xs text-gray-500 truncate">{prof.name}</p>
          </div>
          <Link
            href={`/${prof.slug}`}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-secondary px-3 py-1.5 text-xs font-medium text-secondary hover:bg-secondary/5 transition-colors"
          >
            Agendar novamente
          </Link>
        </div>
      ))}
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────

function ClientDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>("upcoming");
  const reviewAppointmentId = searchParams.get("review");

  // If ?review= is present, switch to history tab
  useEffect(() => {
    if (reviewAppointmentId) {
      setActiveTab("history");
    }
  }, [reviewAppointmentId]);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/client/profile");
        if (!res.ok) {
          router.push("/client/login");
          return;
        }
        const data = await res.json();
        setClient(data.client);
      } catch {
        router.push("/client/login");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/client/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="h-8 w-8 animate-spin text-secondary" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-gray-500">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!client) return null;

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: "upcoming", label: "Próximos", icon: <Calendar className="h-4 w-4" /> },
    { id: "history", label: "Histórico", icon: <History className="h-4 w-4" /> },
    { id: "reviews", label: "Avaliações", icon: <Star className="h-4 w-4" /> },
    { id: "recent", label: "Lojas Recentes", icon: <ChevronRight className="h-4 w-4" /> },
    { id: "profile", label: "Meus dados", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary/10">
              <Zap className="h-3.5 w-3.5 text-secondary" />
            </div>
            <span className="font-heading text-lg font-bold text-foreground">
              Bokkai
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground leading-tight">
                {client.name}
              </p>
              <p className="text-xs text-gray-400 leading-tight">{client.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-red-500 transition-colors"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="sticky top-[57px] z-10 border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-2xl flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? "border-secondary text-secondary"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-2xl px-4 py-6">
        <FadeIn key={activeTab}>
          {activeTab === "upcoming" && (
            <div>
              <h2 className="mb-4 font-heading text-lg font-semibold text-foreground">
                Próximos agendamentos
              </h2>
              <UpcomingTab clientId={client.id} />
            </div>
          )}

          {activeTab === "history" && (
            <div>
              <h2 className="mb-4 font-heading text-lg font-semibold text-foreground">
                Histórico de agendamentos
              </h2>
              <HistoryTab
                initialReviewAppointmentId={reviewAppointmentId}
                onReviewModalClosed={() => {
                  // Remove ?review= from URL after modal is closed
                  router.replace("/client/dashboard");
                }}
              />
            </div>
          )}

          {activeTab === "reviews" && (
            <div>
              <h2 className="mb-4 font-heading text-lg font-semibold text-foreground">
                Minhas Avaliações
              </h2>
              <ReviewsTab />
            </div>
          )}

          {activeTab === "recent" && (
            <div>
              <h2 className="mb-4 font-heading text-lg font-semibold text-foreground">
                Lojas Recentes
              </h2>
              <RecentStoresTab />
            </div>
          )}

          {activeTab === "profile" && (
            <div>
              <h2 className="mb-4 font-heading text-lg font-semibold text-foreground">
                Meus dados
              </h2>
              <ProfileTab client={client} onUpdated={setClient} />
            </div>
          )}
        </FadeIn>
      </main>
    </div>
  );
}

export default function ClientDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <svg className="h-8 w-8 animate-spin text-secondary" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-sm text-gray-500">Carregando...</p>
          </div>
        </div>
      }
    >
      <ClientDashboardContent />
    </Suspense>
  );
}
