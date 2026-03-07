"use client";

import { useEffect, useState, useCallback } from "react";
import { Star, MessageSquare, User, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { FadeIn } from "@/components/ui";
import { formatDate } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ReviewWithDetails {
  id: string;
  appointment_id: string;
  rating: number;
  comment?: string;
  photos: string[];
  reply?: string;
  replied_at?: string;
  created_at: string;
  clients: { name: string; avatar_url?: string } | null;
  services: { name: string } | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StarDisplay({ rating, size = 16 }: { rating: number; size?: number }) {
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

function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-6 shrink-0 text-right text-gray-500">{label}★</span>
      <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="h-full bg-amber-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 shrink-0 text-right text-gray-400 text-xs">{pct}%</span>
    </div>
  );
}

// ─── Review Card ─────────────────────────────────────────────────────────────

function ReviewCard({
  review,
  onReplySubmitted,
}: {
  review: ReviewWithDetails;
  onReplySubmitted: (id: string, reply: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState(review.reply ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  async function handleSubmitReply() {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/reviews/${review.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: replyText.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Erro ao enviar resposta.");
        return;
      }
      toast.success("Resposta publicada!");
      onReplySubmitted(review.id, replyText.trim());
      setReplyOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {review.clients?.avatar_url ? (
            <img
              src={review.clients.avatar_url}
              alt={review.clients.name}
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center">
              <User className="h-4 w-4 text-gray-400" />
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">
              {review.clients?.name ?? "Cliente"}
            </p>
            {review.services?.name && (
              <p className="text-xs text-gray-400">{review.services.name}</p>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <StarDisplay rating={review.rating} size={14} />
          <p className="text-xs text-gray-400 mt-0.5">{formatDate(review.created_at.slice(0, 10))}</p>
        </div>
      </div>

      {/* Comment */}
      {review.comment && (
        <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
      )}

      {/* Photos */}
      {review.photos && review.photos.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {review.photos.map((url, i) => (
            <button
              key={i}
              onClick={() => setLightboxPhoto(url)}
              className="h-16 w-16 rounded-lg overflow-hidden border border-gray-200 hover:opacity-90 transition-opacity"
            >
              <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Professional Reply */}
      {review.reply ? (
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 space-y-1">
          <p className="text-xs font-semibold text-blue-700">Resposta do profissional</p>
          <p className="text-sm text-blue-800">{review.reply}</p>
        </div>
      ) : (
        <div>
          {!replyOpen ? (
            <button
              onClick={() => setReplyOpen(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-secondary/80 transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Responder
            </button>
          ) : (
            <div className="space-y-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Escreva sua resposta..."
                rows={3}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setReplyOpen(false)}
                  className="flex-1 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmitReply}
                  disabled={submitting || !replyText.trim()}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-secondary py-2 text-xs font-semibold text-white hover:bg-secondary/90 disabled:opacity-60"
                >
                  {submitting ? (
                    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : null}
                  Publicar resposta
                </button>
              </div>
            </div>
          )}
        </div>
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
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ReviewsDashboardPage() {
  const [reviews, setReviews] = useState<ReviewWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  const [professionalId, setProfessionalId] = useState<string | null>(null);
  const LIMIT = 10;

  // Rating distribution
  const [distribution, setDistribution] = useState<Record<number, number>>({
    5: 0, 4: 0, 3: 0, 2: 0, 1: 0,
  });

  useEffect(() => {
    async function fetchProfessional() {
      const res = await fetch("/api/professionals");
      if (res.ok) {
        const data = await res.json();
        setProfessionalId(data.professional?.id ?? null);
      }
    }
    fetchProfessional();
  }, []);

  const fetchReviews = useCallback(async () => {
    if (!professionalId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        professional_id: professionalId,
        limit: String(LIMIT),
        offset: String(offset),
      });
      if (ratingFilter !== null) params.set("rating", String(ratingFilter));

      const res = await fetch(`/api/reviews?${params}`);
      if (!res.ok) return;
      const data = await res.json();
      setReviews(data.reviews ?? []);
      setTotal(data.total ?? 0);
      setAverageRating(data.average_rating ?? 0);
      setTotalReviews(data.total_reviews ?? 0);
    } finally {
      setLoading(false);
    }
  }, [professionalId, ratingFilter, offset]);

  // Fetch distribution stats (no filter)
  useEffect(() => {
    if (!professionalId) return;
    async function fetchDistribution() {
      const res = await fetch(`/api/reviews?professional_id=${professionalId}&limit=100&offset=0`);
      if (!res.ok) return;
      const data = await res.json();
      const dist: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      (data.reviews as ReviewWithDetails[])?.forEach((r) => {
        dist[r.rating] = (dist[r.rating] ?? 0) + 1;
      });
      setDistribution(dist);
    }
    fetchDistribution();
  }, [professionalId, totalReviews]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  function handleReplySubmitted(id: string, reply: string) {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, reply } : r))
    );
  }

  function handleRatingFilter(rating: number | null) {
    setRatingFilter(rating);
    setOffset(0);
  }

  const totalPages = Math.ceil(total / LIMIT);
  const currentPage = Math.floor(offset / LIMIT) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Avaliações</h1>
        <p className="text-sm text-gray-500 mt-1">
          Veja o que seus clientes estão dizendo sobre você.
        </p>
      </div>

      <FadeIn>
        {/* Summary Card */}
        {totalReviews > 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row gap-6">
              {/* Average */}
              <div className="flex flex-col items-center justify-center sm:border-r sm:border-gray-100 sm:pr-6 min-w-[120px]">
                <p className="font-heading text-5xl font-bold text-foreground">
                  {averageRating.toFixed(1)}
                </p>
                <StarDisplay rating={Math.round(averageRating)} size={18} />
                <p className="text-xs text-gray-400 mt-1">{totalReviews} avaliações</p>
              </div>
              {/* Distribution */}
              <div className="flex-1 space-y-1.5">
                {[5, 4, 3, 2, 1].map((r) => (
                  <RatingBar
                    key={r}
                    label={String(r)}
                    count={distribution[r] ?? 0}
                    total={totalReviews}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => handleRatingFilter(null)}
            className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              ratingFilter === null
                ? "bg-primary text-white"
                : "border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            Todas
          </button>
          {[5, 4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => handleRatingFilter(r)}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                ratingFilter === r
                  ? "bg-amber-400 text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {r}
              <Star size={12} className={ratingFilter === r ? "fill-white text-white" : "fill-amber-400 text-amber-400"} />
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 animate-pulse">
                <div className="flex gap-3 mb-3">
                  <div className="h-9 w-9 rounded-full bg-gray-100" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-24 rounded bg-gray-100" />
                    <div className="h-3 w-16 rounded bg-gray-100" />
                  </div>
                </div>
                <div className="h-3 w-full rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <Star className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500">
              {ratingFilter !== null
                ? `Nenhuma avaliação com ${ratingFilter} estrela${ratingFilter > 1 ? "s" : ""}.`
                : "Você ainda não tem avaliações."}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              As avaliações aparecem aqui quando clientes concluem agendamentos.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onReplySubmitted={handleReplySubmitted}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <button
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - LIMIT))}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span className="text-xs text-gray-400">
              Página {currentPage} de {totalPages}
            </span>
            <button
              disabled={offset + LIMIT >= total}
              onClick={() => setOffset(offset + LIMIT)}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Próxima
              <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
            </button>
          </div>
        )}
      </FadeIn>
    </div>
  );
}
