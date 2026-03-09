"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import AdminGuard from "@/components/ui/admin-guard";
import { Plus, Trash2, CalendarOff, Clock, X } from "lucide-react";
import { Availability, BlockedDate } from "@/types";
import { formatDate } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DateInputBR } from "@/components/ui/date-input-br";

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
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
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
      className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40"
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
      className={`rounded-xl border p-4 transition-colors ${
        day.active ? "bg-white border-gray-200" : "bg-gray-50 border-gray-100"
      }`}
    >
      {/* Header: toggle + day name */}
      <div className="flex items-center gap-3 mb-3 sm:mb-0">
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

      {/* Time controls - stacked on mobile, inline on desktop */}
      {day.active && (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pl-0 sm:pl-14">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400">Início</span>
            <TimeSelect
              value={day.start_time}
              onChange={(v) => onChange({ ...day, start_time: v })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400">Fim</span>
            <TimeSelect
              value={day.end_time}
              onChange={(v) => onChange({ ...day, end_time: v })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400">Intervalo início</span>
            <TimeSelect
              value={day.break_start}
              onChange={(v) => onChange({ ...day, break_start: v })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400">Intervalo fim</span>
            <TimeSelect
              value={day.break_end}
              onChange={(v) => onChange({ ...day, break_end: v })}
            />
          </div>
        </div>
      )}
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

interface BlockEntry {
  date: string;
  reason: string;
  useTime: boolean;
  start_time: string;
  end_time: string;
}

function emptyEntry(): BlockEntry {
  return { date: "", reason: "", useTime: false, start_time: "08:00", end_time: "12:00" };
}

function BlockDateModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (entries: BlockEntry[]) => Promise<void>;
}) {
  const [entries, setEntries] = useState<BlockEntry[]>([emptyEntry()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateEntry(index: number, patch: Partial<BlockEntry>) {
    setEntries((prev) => prev.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  }

  function addEntry() {
    setEntries((prev) => [...prev, emptyEntry()]);
  }

  function removeEntry(index: number) {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const missing = entries.find((en) => !en.date);
    if (missing) {
      setError("Preencha a data em todas as entradas.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(entries);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao bloquear data.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200 max-h-[90vh] flex flex-col">
        <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
          <h2 className="font-heading text-lg font-semibold text-foreground">Bloquear Data(s)</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto px-6 py-5 space-y-4 flex-1">
            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
            )}

            {entries.map((entry, idx) => (
              <div key={idx} className="rounded-xl border border-gray-200 p-4 space-y-3 relative">
                {entries.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEntry(idx)}
                    className="absolute right-3 top-3 text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-foreground">
                    Data <span className="text-red-500">*</span>
                  </label>
                  <DateInputBR
                    value={entry.date}
                    onChange={(iso) => updateEntry(idx, { date: iso })}
                    className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-foreground">Motivo (opcional)</label>
                  <input
                    type="text"
                    value={entry.reason}
                    onChange={(e) => updateEntry(idx, { reason: e.target.value })}
                    placeholder="Ex: Feriado, Folga, Férias"
                    className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                {/* Partial-day toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div
                    role="checkbox"
                    aria-checked={entry.useTime}
                    onClick={() => updateEntry(idx, { useTime: !entry.useTime })}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${entry.useTime ? "bg-secondary" : "bg-gray-300"}`}
                  >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${entry.useTime ? "translate-x-5" : "translate-x-0.5"}`} />
                  </div>
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Bloquear horário específico
                  </span>
                </label>

                {entry.useTime && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-gray-400">Das</span>
                      <TimeSelect
                        value={entry.start_time}
                        onChange={(v) => updateEntry(idx, { start_time: v })}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-gray-400">Até</span>
                      <TimeSelect
                        value={entry.end_time}
                        onChange={(v) => updateEntry(idx, { end_time: v })}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addEntry}
              className="flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-secondary/80 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Adicionar outra data
            </button>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {saving ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Salvando…
                </>
              ) : (
                `Bloquear (${entries.length})`
              )}
            </button>
          </div>
        </form>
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
        toast.error(json.error ?? "Erro ao salvar horários.");
        return;
      }
      toast.success("Horários salvos com sucesso!");
    } finally {
      setSavingSchedule(false);
    }
  }

  async function handleBlockDate(entries: BlockEntry[]) {
    const payload = entries.map((e) => ({
      date: e.date,
      reason: e.reason || undefined,
      ...(e.useTime ? { start_time: e.start_time, end_time: e.end_time } : {}),
    }));
    const res = await fetch("/api/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Erro ao bloquear data.");
    setBlockModalOpen(false);
    await fetchBlockedDates();
    const count = entries.length;
    toast.success(count === 1 ? "Data bloqueada com sucesso!" : `${count} datas bloqueadas com sucesso!`);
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
        toast.error(json.error ?? "Erro ao remover bloqueio.");
        return;
      }
      setRemovingBlock(null);
      await fetchBlockedDates();
      toast.success("Bloqueio removido com sucesso!");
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
    <AdminGuard>
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      {/* ── Availability Schedule ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Disponibilidade</h1>
          <p className="mt-1 text-sm text-gray-500">
            Configure seus horários de atendimento semanais.
          </p>
        </div>
        <button
          onClick={handleSaveSchedule}
          disabled={savingSchedule || loadingSchedule}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm w-full sm:w-auto"
        >
          {savingSchedule ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Salvando…
            </>
          ) : (
            "Salvar Horários"
          )}
        </button>
      </div>

      <div className="space-y-2 mb-12">
        {loadingSchedule ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : (
          days.map((day) => (
            <DayRow key={day.day_of_week} day={day} onChange={updateDay} />
          ))
        )}
      </div>

      {/* ── Blocked Dates ─────────────────────────────────────── */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Dias Bloqueados
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Datas em que você não estará disponível para agendamentos.
            </p>
          </div>
          <button
            onClick={() => setBlockModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent/90 transition-colors shadow-sm w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Bloquear Data
          </button>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {loadingBlocked ? (
            <div className="space-y-0">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-4 px-6 py-4 border-b border-gray-50 last:border-0">
                  <div className="h-4 w-28 rounded bg-gray-200 animate-pulse" />
                  <div className="h-4 w-40 rounded bg-gray-200 animate-pulse" />
                </div>
              ))}
            </div>
          ) : blockedDates.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-3">
                <CalendarOff className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-gray-500">Nenhuma data bloqueada</p>
              <p className="text-xs text-gray-400 mt-1">Bloqueie datas para não receber agendamentos</p>
            </div>
          ) : (
            <>
            <table className="w-full text-sm hidden md:table">
              <thead className="border-b border-gray-100 bg-gray-50/50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-3">Data</th>
                  <th className="px-6 py-3">Motivo</th>
                  <th className="px-6 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {blockedDates.map((bd) => (
                  <tr key={bd.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {formatDate(bd.date)}
                      {bd.start_time && bd.end_time ? (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                          <Clock className="h-3 w-3" />
                          {bd.start_time.slice(0, 5)}–{bd.end_time.slice(0, 5)}
                        </span>
                      ) : (
                        <span className="ml-2 text-xs text-gray-400">Dia inteiro</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {bd.reason ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setRemovingBlock(bd)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-gray-50">
              {blockedDates.map((bd) => (
                <div key={bd.id} className="flex items-center justify-between px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{formatDate(bd.date)}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {bd.start_time && bd.end_time
                        ? `${bd.start_time.slice(0, 5)}–${bd.end_time.slice(0, 5)} · ${bd.reason ?? "Sem motivo"}`
                        : `Dia inteiro · ${bd.reason ?? "Sem motivo"}`}
                    </p>
                  </div>
                  <button
                    onClick={() => setRemovingBlock(bd)}
                    className="shrink-0 ml-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            </>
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

      <ConfirmDialog
        open={!!removingBlock}
        onClose={() => setRemovingBlock(null)}
        onConfirm={handleRemoveBlock}
        title="Remover bloqueio"
        description="Tem certeza que deseja remover este bloqueio? A data ficará disponível para agendamentos."
        confirmText="Remover"
        isLoading={removing}
        variant="warning"
      />
    </div>
    </AdminGuard>
  );
}
