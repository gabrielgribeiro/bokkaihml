"use client";

import { useState } from "react";
import { X, Star } from "lucide-react";

interface ClientRatingModalProps {
  appointment: {
    id: string;
    clients: { name: string } | { name: string }[] | null;
    date: string;
    start_time: string;
  };
  onConfirm: (rating: number) => void;
  onSkip: () => void;
  onClose: () => void;
  loading: boolean;
}

const LABELS = ["", "Péssimo", "Ruim", "Regular", "Bom", "Excelente"];

export function ClientRatingModal({
  appointment,
  onConfirm,
  onSkip,
  onClose,
  loading,
}: ClientRatingModalProps) {
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);

  const client = Array.isArray(appointment.clients)
    ? appointment.clients[0]
    : appointment.clients;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Avaliar Cliente
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">
              {client?.name ?? "Cliente"}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-4">
          <p className="text-sm text-gray-600 text-center">
            Como foi o atendimento com{" "}
            <span className="font-medium">{client?.name ?? "este cliente"}</span>?
          </p>

          <div className="flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                onClick={() => setSelectedRating(star)}
                className="transition-transform hover:scale-110 p-1"
              >
                <Star
                  className={`h-9 w-9 transition-colors ${
                    star <= (hoveredStar || selectedRating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-gray-200 text-gray-200"
                  }`}
                />
              </button>
            ))}
          </div>

          <p className="text-center text-sm font-medium text-gray-700 min-h-[1.25rem]">
            {selectedRating > 0 ? LABELS[selectedRating] : ""}
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onSkip}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            Pular
          </button>
          <button
            onClick={() => selectedRating > 0 && onConfirm(selectedRating)}
            disabled={loading || selectedRating === 0}
            className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-secondary/90 disabled:opacity-50 transition-colors"
          >
            {loading ? "Confirmando…" : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
