"use client";

import { useCallback, useEffect, useState } from "react";
import { Availability, BlockedDate } from "@/types";
import { formatDate } from "@/lib/utils";

// ── Toast ────────────────────────────────────────────────────────────────────

type ToastType = "success" | "error";

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

function Toast({
  toasts,
  dismiss,
}: {
  toasts: ToastMessage[];
  dismiss: (id: number) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
            t.type === "success" ? "bg-secondary" : "bg-red-500"
          }`}
        >
          <span>{t.message}</span>
          <button
            onClick={() => dismiss(t.id)}
            className="ml-2 opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Switch ────────────────────────────────────────────────────────────────────

function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
        checked ? "bg-secondary" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

// ── Time Select ───────────────────────────────────────────────────────────────

const TIME_OPTIONS: string[] = [];
for (let h = 6; h <= 22; h++) {
  TIME_OPTIONS.push(`${String(h).padStart(2, "0")}:00`);
  if (h < 22) TIME_OPTIONS.push(`${String(h).padStart(2, "0")}:30`);
}

function TimeSelect({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
    >
      {TIME_OPTIONS.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>
  );
}

// ── Day Row ───────────────────────────────────────────────────────────────────

const DAY_NAMES = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

interface DayAvailability {
  day_of_week: number;
  active: boolean;
  start_time: string;
  end_time: string;
  break_start: string;
  break_end: string;
}

function DayRow({
  day,
  onChange,
}: {
  day: DayAvailability;
  onChange: (updated: DayAvailability) => void;
}) {
  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        day.active ? "bg-white" : "bg-gray-50"
      }`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex w-36 items-center gap-3">
          <Switch
            checked={day.active}
            onChange={() => onChange({ ...day, active: !day.active })}
          />
          <span
            className={`text-sm font-medium ${
              day.active ? "text-foreground" : "text-gray-400"
            }`}
          >
            {DAY_NAMES[day.day_of_week]}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">Início:</span>
          <TimeSelect
            value={day.start_time}
            onChange={(v) => onChange({ ...day, start_time: v })}
            disabled={!day.active}
          />
          <span className="text-xs text-gray-500">Fim:</span>
          <TimeSelect
            value={day.end_time}
            onChange={(v) => onChange({ ...day, end_time: v })}
            disabled={!day.active}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">Intervalo:</span>
          <TimeSelect
            value={day.break_start}
            onChange={(v) => onChange({ ...day, break_start: v })}
            disabled={!day.active}
          />
          <span className="text-xs text-gray-500">até</span>
          <TimeSelect
            value={day.break_end}
            onChange={(v) => onChange({ ...day, break_end: v })}
            disabled={!day.active}
          />
        </div>
      </div>
    </div>
  );
}

// ── Default schedule ──────────────────────────────────────────────────────────

function defaultDays(): DayAvailability[] {
  return Array.from({ length: 7 }, (_, i) => ({
    day_of_week: i,
    active: i >= 1 && i <= 5,
    start_time: "08:00",
    end_time: "18:00",
    break_start: "12:00",
    break_end: "13:00",
  }));
}

// ── Block Date Modal ──────────────────────────────────────────────────────────

function BlockDateModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (date: string, reason: string) => Promise<void>;
}) {
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!date) {
      setError("A data é obrigatória.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(date, reason);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao bloquear data.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Bloquear Data</h2>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Data <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Motivo (opcional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Feriado, Folga, Férias"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </form>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form=""
            disabled={saving}
            onClick={(e) => {
              e.preventDefault();
              const formEl = (e.currentTarget as HTMLElement)
                .closest(".fixed")
                ?.querySelector("form");
              formEl?.requestSubmit();
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
          >
            {saving ? "Salvando…" : "Bloquear"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Remove Block Confirmation ─────────────────────────────────────────────────

function RemoveBlockDialog({
  onConfirm,
  onCancel,
  removing,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  removing: boolean;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white shadow-xl">
        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">
            Remover bloqueio
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Tem certeza que deseja remover este bloqueio?
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onCancel}
            disabled={removing}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={removing}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {removing ? "Removendo…" : "Remover"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AvailabilityPage() {
  const [days, setDays] = useState<DayAvailability[]>(defaultDays());
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [loadingSchedule, setLoadingSchedule] = useState(true);

  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loadingBlocked, setLoadingBlocked] = useState(true);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [removingBlock, setRemovingBlock] = useState<BlockedDate | null>(null);
  const [removing, setRemoving] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function addToast(message: string, type: ToastType = "success") {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }

  function dismissToast(id: number) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  const fetchAvailability = useCallback(async () => {
    setLoadingSchedule(true);
    try {
      const res = await fetch("/api/availability");
      const json = await res.json();
      if (res.ok && json.availability?.length > 0) {
        const loaded: DayAvailability[] = defaultDays().map((d) => {
          const saved = (json.availability as Availability[]).find(
            (a) => a.day_of_week === d.day_of_week
          );
          if (!saved) return d;
          return {
            day_of_week: saved.day_of_week,
            active: saved.active,
            start_time: saved.start_time?.slice(0, 5) ?? d.start_time,
            end_time: saved.end_time?.slice(0, 5) ?? d.end_time,
            break_start: saved.break_start?.slice(0, 5) ?? d.break_start,
            break_end: saved.break_end?.slice(0, 5) ?? d.break_end,
          };
        });
        setDays(loaded);
      }
    } finally {
      setLoadingSchedule(false);
    }
  }, []);

  const fetchBlockedDates = useCallback(async () => {
    setLoadingBlocked(true);
    try {
      const res = await fetch("/api/blocked-dates");
      const json = await res.json();
      if (res.ok) setBlockedDates(json.blockedDates ?? []);
    } finally {
      setLoadingBlocked(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
    fetchBlockedDates();
  }, [fetchAvailability, fetchBlockedDates]);

  async function handleSaveSchedule() {
    setSavingSchedule(true);
    try {
      const res = await fetch("/api/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability: days }),
      });
      const json = await res.json();
      if (!res.ok) {
        addToast(json.error ?? "Erro ao salvar horários.", "error");
        return;
      }
      addToast("Horários salvos com sucesso!");
    } finally {
      setSavingSchedule(false);
    }
  }

  async function handleBlockDate(date: string, reason: string) {
    const res = await fetch("/api/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, reason }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Erro ao bloquear data.");
    setBlockModalOpen(false);
    await fetchBlockedDates();
    addToast("Data bloqueada com sucesso!");
  }

  async function handleRemoveBlock() {
    if (!removingBlock) return;
    setRemoving(true);
    try {
      const res = await fetch(`/api/blocked-dates/${removingBlock.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = await res.json();
        addToast(json.error ?? "Erro ao remover bloqueio.", "error");
        return;
      }
      setRemovingBlock(null);
      await fetchBlockedDates();
      addToast("Bloqueio removido com sucesso!");
    } finally {
      setRemoving(false);
    }
  }

  function updateDay(updated: DayAvailability) {
    setDays((prev) =>
      prev.map((d) => (d.day_of_week === updated.day_of_week ? updated : d))
    );
  }

  return (
    <div className="p-8">
      {/* ── Availability Schedule ─────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Disponibilidade</h1>
          <p className="mt-1 text-sm text-gray-500">
            Configure seus horários de atendimento semanais.
          </p>
        </div>
        <button
          onClick={handleSaveSchedule}
          disabled={savingSchedule || loadingSchedule}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
        >
          {savingSchedule ? "Salvando…" : "Salvar Horários"}
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {loadingSchedule ? (
          <div className="rounded-xl border bg-white p-8 text-center text-gray-500 shadow-sm">
            Carregando horários…
          </div>
        ) : (
          days.map((day) => (
            <DayRow key={day.day_of_week} day={day} onChange={updateDay} />
          ))
        )}
      </div>

      {/* ── Blocked Dates ─────────────────────────────────────── */}
      <div className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Dias Bloqueados
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Datas em que você não estará disponível para agendamentos.
            </p>
          </div>
          <button
            onClick={() => setBlockModalOpen(true)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
          >
            + Bloquear Data
          </button>
        </div>

        <div className="mt-4 rounded-xl border bg-white shadow-sm overflow-hidden">
          {loadingBlocked ? (
            <div className="p-8 text-center text-gray-500">
              Carregando datas bloqueadas…
            </div>
          ) : blockedDates.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Nenhuma data bloqueada.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-3">Data</th>
                  <th className="px-6 py-3">Motivo</th>
                  <th className="px-6 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {blockedDates.map((bd) => (
                  <tr key={bd.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {formatDate(bd.date)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {bd.reason ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setRemovingBlock(bd)}
                        className="rounded px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Modals ───────────────────────────────────────────────── */}
      {blockModalOpen && (
        <BlockDateModal
          onClose={() => setBlockModalOpen(false)}
          onSave={handleBlockDate}
        />
      )}

      {removingBlock && (
        <RemoveBlockDialog
          onConfirm={handleRemoveBlock}
          onCancel={() => setRemovingBlock(null)}
          removing={removing}
        />
      )}

      <Toast toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
