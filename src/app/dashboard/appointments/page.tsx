"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { APP_URL } from "@/lib/constants";
import { generateAppointmentReminderLink } from "@/lib/whatsapp";

// ── Types ─────────────────────────────────────────────────────────────────────

type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

interface AppointmentService {
  id: string;
  name: string;
  price_cents: number;
  duration_minutes: number;
}

interface AppointmentClient {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
}

interface AppointmentItem {
  id: string;
  professional_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  created_at: string;
  service_id: string;
  client_id: string;
  services: AppointmentService | AppointmentService[] | null;
  clients: AppointmentClient | AppointmentClient[] | null;
}

interface Stats {
  today: number;
  this_week: number;
  this_month: number;
  revenue_month: number;
  pending: number;
}

interface ServiceOption {
  id: string;
  name: string;
}

// ── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const config: Record<
    AppointmentStatus,
    { label: string; className: string }
  > = {
    pending: {
      label: "Pendente",
      className: "bg-amber-100 text-amber-800",
    },
    confirmed: {
      label: "Confirmado",
      className: "bg-green-100 text-green-800",
    },
    completed: { label: "Concluído", className: "bg-blue-100 text-blue-800" },
    cancelled: { label: "Cancelado", className: "bg-red-100 text-red-700" },
  };
  const { label, className } = config[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

// ── Stats Cards ───────────────────────────────────────────────────────────────

function StatsCards({ stats }: { stats: Stats | null }) {
  const items = [
    {
      label: "Pendentes",
      value: stats?.pending ?? "—",
      suffix: "aguardando",
      iconColor: "bg-amber-50 text-amber-600",
    },
    {
      label: "Hoje",
      value: stats?.today ?? "—",
      suffix: "agendamentos",
      iconColor: "bg-blue-50 text-blue-600",
    },
    {
      label: "Esta semana",
      value: stats?.this_week ?? "—",
      suffix: "agendamentos",
      iconColor: "bg-purple-50 text-purple-600",
    },
    {
      label: "Este mês",
      value: stats?.this_month ?? "—",
      suffix: "agendamentos",
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Faturamento do mês",
      value: stats != null ? formatCurrency(stats.revenue_month) : "—",
      suffix: null,
      iconColor: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
        >
          <p className="text-sm font-medium text-gray-500">{item.label}</p>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {stats == null ? (
              <span className="inline-block h-7 w-16 rounded bg-gray-200 animate-pulse" />
            ) : (
              <>
                {item.value}
                {item.suffix && (
                  <span className="ml-1 text-xs font-normal text-gray-400">
                    {item.suffix}
                  </span>
                )}
              </>
            )}
          </p>
        </div>
      ))}
    </div>
  );
}

// ── Filters ───────────────────────────────────────────────────────────────────

type StatusTab = "pending" | "upcoming" | "completed" | "cancelled" | "all";

const STATUS_TABS: { value: StatusTab; label: string }[] = [
  { value: "pending", label: "Pendentes" },
  { value: "upcoming", label: "Próximos" },
  { value: "completed", label: "Concluídos" },
  { value: "cancelled", label: "Cancelados" },
  { value: "all", label: "Todos" },
];

interface Filters {
  status: StatusTab;
  date_from: string;
  date_to: string;
  service_id: string;
  search: string;
}

function AppointmentFilters({
  filters,
  services,
  onChange,
}: {
  filters: Filters;
  services: ServiceOption[];
  onChange: (f: Partial<Filters>) => void;
}) {
  return (
    <div className="space-y-4">
      {/* Status tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border bg-white p-1 shadow-sm">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => onChange({ status: tab.value })}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              filters.status === tab.value
                ? "bg-primary text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Additional filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500">De</label>
          <input
            type="date"
            value={filters.date_from}
            onChange={(e) => onChange({ date_from: e.target.value })}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500">Até</label>
          <input
            type="date"
            value={filters.date_to}
            onChange={(e) => onChange({ date_to: e.target.value })}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filters.service_id}
          onChange={(e) => onChange({ service_id: e.target.value })}
          className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Todos os serviços</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Buscar por cliente…"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          className="min-w-[180px] rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {(filters.date_from ||
          filters.date_to ||
          filters.service_id ||
          filters.search) && (
          <button
            onClick={() =>
              onChange({ date_from: "", date_to: "", service_id: "", search: "" })
            }
            className="text-xs font-medium text-gray-500 hover:text-gray-800 underline"
          >
            Limpar filtros
          </button>
        )}
      </div>
    </div>
  );
}

// ── Appointment Table ─────────────────────────────────────────────────────────

function formatAppointmentDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function AppointmentTable({
  appointments,
  loading,
  onView,
  onComplete,
  onCancel,
  onConfirm,
  onReschedule,
  onUnavailable,
  slug,
  businessName,
}: {
  appointments: AppointmentItem[];
  loading: boolean;
  onView: (a: AppointmentItem) => void;
  onComplete: (a: AppointmentItem) => void;
  onCancel: (a: AppointmentItem) => void;
  onConfirm: (a: AppointmentItem) => void;
  onReschedule: (a: AppointmentItem) => void;
  onUnavailable: (a: AppointmentItem) => void;
  slug: string;
  businessName: string;
}) {
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Sao_Paulo",
  });

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
        Carregando agendamentos…
      </div>
    );
  }

  if (appointments.length === 0) {
    const profileUrl = slug ? `${APP_URL}/${slug}` : null;
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm">
        <p className="text-gray-500">
          Nenhum agendamento encontrado. Compartilhe seu link para receber
          agendamentos!
        </p>
        {profileUrl && (
          <p className="mt-3 text-sm font-medium text-secondary">
            <a href={profileUrl} target="_blank" rel="noopener noreferrer">
              {profileUrl}
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Desktop table */}
      <div className="hidden md:block">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-6 py-3">Data</th>
              <th className="px-6 py-3">Horário</th>
              <th className="px-6 py-3">Cliente</th>
              <th className="px-6 py-3">Serviço</th>
              <th className="px-6 py-3">Preço</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {appointments.map((appt) => {
              const service = Array.isArray(appt.services)
                ? appt.services[0]
                : appt.services;
              const client = Array.isArray(appt.clients)
                ? appt.clients[0]
                : appt.clients;
              const isFuture = appt.date >= today;
              const canAct = appt.status === "confirmed";
              const isPending = appt.status === "pending";

              return (
                <tr key={appt.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-foreground">
                    {formatAppointmentDate(appt.date)}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {appt.start_time.slice(0, 5)} – {appt.end_time.slice(0, 5)}
                  </td>
                  <td className="px-6 py-4 text-foreground">
                    {client?.name ?? "—"}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {service?.name ?? "—"}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {service?.price_cents != null
                      ? formatCurrency(service.price_cents)
                      : "—"}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={appt.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => onView(appt)}
                      className="mr-1 rounded px-2 py-1 text-xs font-medium text-primary hover:bg-blue-50"
                    >
                      Detalhes
                    </button>
                    {client?.phone && (
                      <a
                        href={generateAppointmentReminderLink({
                          clientPhone: client.phone,
                          clientName: client.name ?? "",
                          serviceName: service?.name ?? "",
                          date: formatAppointmentDate(appt.date),
                          time: appt.start_time.slice(0, 5),
                          businessName,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mr-1 rounded px-2 py-1 text-xs font-medium text-[#25D366] hover:bg-green-50"
                      >
                        📱 WhatsApp
                      </a>
                    )}
                    {isPending && (
                      <>
                        <button
                          onClick={() => onConfirm(appt)}
                          className="mr-1 rounded px-2 py-1 text-xs font-medium text-green-600 hover:bg-green-50"
                        >
                          Aprovar
                        </button>
                        <button
                          onClick={() => onReschedule(appt)}
                          className="mr-1 rounded px-2 py-1 text-xs font-medium text-amber-600 hover:bg-amber-50"
                        >
                          Reagendar
                        </button>
                        <button
                          onClick={() => onUnavailable(appt)}
                          className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          Indisponível
                        </button>
                      </>
                    )}
                    {canAct && (
                      <>
                        <label className="mr-1 inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            onChange={() => onComplete(appt)}
                          />
                          <span className="relative h-4 w-7 rounded-full bg-gray-300 peer-checked:bg-blue-600 transition-colors after:absolute after:top-0.5 after:left-0.5 after:h-3 after:w-3 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-3" />
                          Compareceu
                        </label>
                        {isFuture && (
                          <button
                            onClick={() => onCancel(appt)}
                            className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Cancelar
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y md:hidden">
        {appointments.map((appt) => {
          const service = Array.isArray(appt.services)
            ? appt.services[0]
            : appt.services;
          const client = Array.isArray(appt.clients)
            ? appt.clients[0]
            : appt.clients;
          const isFuture = appt.date >= today;
          const canAct = appt.status === "confirmed";
          const isPending = appt.status === "pending";

          return (
            <li key={appt.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">
                    {client?.name ?? "—"}
                  </p>
                  <p className="mt-0.5 text-sm text-gray-500">
                    {service?.name ?? "—"}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatAppointmentDate(appt.date)} ·{" "}
                    {appt.start_time.slice(0, 5)} – {appt.end_time.slice(0, 5)}
                  </p>
                  {service?.price_cents != null && (
                    <p className="mt-0.5 text-sm font-medium text-secondary">
                      {formatCurrency(service.price_cents)}
                    </p>
                  )}
                </div>
                <StatusBadge status={appt.status} />
              </div>
              <div className="mt-3 flex gap-2 flex-wrap">
                <button
                  onClick={() => onView(appt)}
                  className="rounded border border-gray-300 px-3 py-1 text-xs font-medium text-primary hover:bg-blue-50"
                >
                  Detalhes
                </button>
                {client?.phone && (
                  <a
                    href={generateAppointmentReminderLink({
                      clientPhone: client.phone,
                      clientName: client.name ?? "",
                      serviceName: service?.name ?? "",
                      date: formatAppointmentDate(appt.date),
                      time: appt.start_time.slice(0, 5),
                      businessName,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border border-green-200 px-3 py-1 text-xs font-medium text-[#25D366] hover:bg-green-50"
                  >
                    📱 WhatsApp
                  </a>
                )}
                {isPending && (
                  <>
                    <button
                      onClick={() => onConfirm(appt)}
                      className="rounded border border-green-200 px-3 py-1 text-xs font-medium text-green-600 hover:bg-green-50"
                    >
                      Aprovar
                    </button>
                    <button
                      onClick={() => onReschedule(appt)}
                      className="rounded border border-amber-200 px-3 py-1 text-xs font-medium text-amber-600 hover:bg-amber-50"
                    >
                      Reagendar
                    </button>
                    <button
                      onClick={() => onUnavailable(appt)}
                      className="rounded border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Indisponível
                    </button>
                  </>
                )}
                {canAct && (
                  <>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-blue-200 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        onChange={() => onComplete(appt)}
                      />
                      <span className="relative h-4 w-7 rounded-full bg-gray-300 peer-checked:bg-blue-600 transition-colors after:absolute after:top-0.5 after:left-0.5 after:h-3 after:w-3 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-3" />
                      Compareceu
                    </label>
                    {isFuture && (
                      <button
                        onClick={() => onCancel(appt)}
                        className="rounded border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Cancelar
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ── Pagination ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20;

function Pagination({
  total,
  offset,
  onPage,
}: {
  total: number;
  offset: number;
  onPage: (offset: number) => void;
}) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-6 py-3 shadow-sm">
      <p className="text-sm text-gray-500">
        Mostrando {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} de{" "}
        {total} agendamentos
      </p>
      <div className="flex gap-1">
        <button
          disabled={currentPage === 1}
          onClick={() => onPage(offset - PAGE_SIZE)}
          className="rounded px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40"
        >
          ← Anterior
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          let page = i + 1;
          if (totalPages > 5) {
            if (currentPage <= 3) page = i + 1;
            else if (currentPage >= totalPages - 2)
              page = totalPages - 4 + i;
            else page = currentPage - 2 + i;
          }
          return (
            <button
              key={page}
              onClick={() => onPage((page - 1) * PAGE_SIZE)}
              className={`rounded px-3 py-1 text-sm font-medium ${
                page === currentPage
                  ? "bg-primary text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          );
        })}
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPage(offset + PAGE_SIZE)}
          className="rounded px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40"
        >
          Próxima →
        </button>
      </div>
    </div>
  );
}

// ── Detail Modal ──────────────────────────────────────────────────────────────

function AppointmentDetailModal({
  appointment,
  onClose,
  businessName,
}: {
  appointment: AppointmentItem;
  onClose: () => void;
  businessName: string;
}) {
  const service = Array.isArray(appointment.services)
    ? appointment.services[0]
    : appointment.services;
  const client = Array.isArray(appointment.clients)
    ? appointment.clients[0]
    : appointment.clients;

  const rows: { label: string; value: string | null | undefined }[] = [
    { label: "Cliente", value: client?.name },
    { label: "E-mail", value: client?.email },
    { label: "Telefone", value: client?.phone ?? "Não informado" },
    { label: "Serviço", value: service?.name },
    {
      label: "Duração",
      value: service?.duration_minutes
        ? `${service.duration_minutes} minutos`
        : undefined,
    },
    {
      label: "Preço",
      value:
        service?.price_cents != null
          ? formatCurrency(service.price_cents)
          : undefined,
    },
    { label: "Data", value: formatAppointmentDate(appointment.date) },
    {
      label: "Horário",
      value: `${appointment.start_time.slice(0, 5)} – ${appointment.end_time.slice(0, 5)}`,
    },
    {
      label: "Observações",
      value: appointment.notes ?? "Nenhuma observação",
    },
    {
      label: "Criado em",
      value: new Date(appointment.created_at).toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
      }),
    },
  ];

  if (appointment.cancellation_reason) {
    rows.push({
      label: "Motivo do cancelamento",
      value: appointment.cancellation_reason,
    });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">
            Detalhes do Agendamento
          </h2>
          <div className="flex items-center gap-3">
            <StatusBadge status={appointment.status} />
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-6 py-4">
          <dl className="space-y-3">
            {rows.map((row) => (
              <div key={row.label} className="flex gap-4">
                <dt className="w-40 shrink-0 text-sm font-medium text-gray-500">
                  {row.label}
                </dt>
                <dd className="text-sm text-foreground">
                  {row.value ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex justify-between items-center border-t px-6 py-4">
          <div>
            {client?.phone && (
              <a
                href={generateAppointmentReminderLink({
                  clientPhone: client.phone,
                  clientName: client.name ?? "",
                  serviceName: service?.name ?? "",
                  date: formatAppointmentDate(appointment.date),
                  time: appointment.start_time.slice(0, 5),
                  businessName,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white hover:opacity-90"
                style={{ backgroundColor: "#25D366" }}
              >
                📱 Enviar lembrete por WhatsApp
              </a>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Reschedule Modal ──────────────────────────────────────────────────────────

function RescheduleModal({
  appointment,
  onConfirm,
  onClose,
  loading,
}: {
  appointment: AppointmentItem;
  onConfirm: (date: string, startTime: string) => void;
  onClose: () => void;
  loading: boolean;
}) {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const service = Array.isArray(appointment.services)
    ? appointment.services[0]
    : appointment.services;
  const client = Array.isArray(appointment.clients)
    ? appointment.clients[0]
    : appointment.clients;

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Sao_Paulo",
  });

  useEffect(() => {
    if (!selectedDate || !service) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSelectedTime("");

    const params = new URLSearchParams({
      professional_id: appointment.professional_id ?? "",
      service_id: appointment.service_id,
      date: selectedDate,
    });

    fetch(`/api/slots?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setSlots(data.slots ?? []);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, service, appointment.professional_id, appointment.service_id]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">
            Reagendar Agendamento
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Reagendar agendamento de{" "}
            <span className="font-medium">{client?.name ?? "cliente"}</span>
            {service && (
              <>
                {" "}— {service.name}
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Atual: {formatAppointmentDate(appointment.date)} às{" "}
            {appointment.start_time.slice(0, 5)}
          </p>
        </div>

        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nova data
            </label>
            <input
              type="date"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {selectedDate && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Horário disponível
              </label>
              {loadingSlots ? (
                <p className="text-sm text-gray-400">Carregando horários…</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Nenhum horário disponível nesta data.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                  {slots
                    .filter((s) => s.available)
                    .map((slot) => (
                      <button
                        key={slot.time}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                          selectedTime === slot.time
                            ? "border-primary bg-primary text-white"
                            : "border-gray-200 text-gray-700 hover:border-primary hover:bg-primary/5"
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => onConfirm(selectedDate, selectedTime)}
            disabled={loading || !selectedDate || !selectedTime}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Reagendando…" : "Confirmar reagendamento"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Cancel Dialog ─────────────────────────────────────────────────────────────

function CancelDialog({
  appointment,
  onConfirm,
  onClose,
  loading,
}: {
  appointment: AppointmentItem;
  onConfirm: (reason: string) => void;
  onClose: () => void;
  loading: boolean;
}) {
  const [reason, setReason] = useState("");
  const client = Array.isArray(appointment.clients)
    ? appointment.clients[0]
    : appointment.clients;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">
            Cancelar Agendamento
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Cancelar agendamento de{" "}
            <span className="font-medium">{client?.name ?? "cliente"}</span> em{" "}
            {formatAppointmentDate(appointment.date)} às{" "}
            {appointment.start_time.slice(0, 5)}?
          </p>
        </div>
        <div className="px-6 py-4">
          <label className="block text-sm font-medium text-gray-700">
            Motivo (opcional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Informe o motivo do cancelamento…"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Voltar
          </button>
          <button
            onClick={() => onConfirm(reason)}
            disabled={loading}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Cancelando…" : "Confirmar cancelamento"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: Filters = {
  status: "pending",
  date_from: "",
  date_to: "",
  service_id: "",
  search: "",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [slug, setSlug] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [viewingAppointment, setViewingAppointment] =
    useState<AppointmentItem | null>(null);
  const [cancelingAppointment, setCancelingAppointment] =
    useState<AppointmentItem | null>(null);
  const [reschedulingAppointment, setReschedulingAppointment] =
    useState<AppointmentItem | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch professional slug and services (once)
  useEffect(() => {
    async function init() {
      const [servicesRes, profileRes] = await Promise.all([
        fetch("/api/services"),
        fetch("/api/professionals"),
      ]);
      if (servicesRes.ok) {
        const json = await servicesRes.json();
        setServices(json.services ?? []);
      }
      if (profileRes.ok) {
        const json = await profileRes.json();
        setSlug(json.professional?.slug ?? "");
        setBusinessName(json.professional?.business_name ?? "");
      }
    }
    init();
  }, []);

  // Fetch stats (on mount)
  useEffect(() => {
    fetch("/api/appointments/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.today != null) setStats(json);
      });
  }, []);

  const fetchAppointments = useCallback(
    async (currentFilters: Filters, currentOffset: number) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("status", currentFilters.status);
        if (currentFilters.date_from)
          params.set("date_from", currentFilters.date_from);
        if (currentFilters.date_to)
          params.set("date_to", currentFilters.date_to);
        if (currentFilters.service_id)
          params.set("service_id", currentFilters.service_id);
        if (currentFilters.search)
          params.set("search", currentFilters.search);
        params.set("limit", String(PAGE_SIZE));
        params.set("offset", String(currentOffset));

        const res = await fetch(`/api/appointments?${params.toString()}`);
        const json = await res.json();
        if (res.ok) {
          setAppointments(json.appointments ?? []);
          setTotal(json.total ?? 0);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Refetch when filters or offset change
  useEffect(() => {
    fetchAppointments(filters, offset);
  }, [fetchAppointments, filters, offset]);

  function handleFilterChange(partial: Partial<Filters>) {
    setFilters((prev) => ({ ...prev, ...partial }));
    setOffset(0); // reset to first page on filter change
  }

  async function handleConfirm(appt: AppointmentItem) {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appt.id}/confirm`, {
        method: "PATCH",
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao confirmar agendamento.");
        return;
      }
      toast.success("Agendamento confirmado!");
      await fetchAppointments(filters, offset);
      fetch("/api/appointments/stats")
        .then((r) => r.json())
        .then((s) => {
          if (s.today != null) setStats(s);
        });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleComplete(appt: AppointmentItem) {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appt.id}/complete`, {
        method: "PATCH",
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao concluir agendamento.");
        return;
      }
      toast.success("Agendamento marcado como concluído!");
      await fetchAppointments(filters, offset);
      // Refresh stats
      fetch("/api/appointments/stats")
        .then((r) => r.json())
        .then((s) => {
          if (s.today != null) setStats(s);
        });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCancel(reason: string) {
    if (!cancelingAppointment) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/appointments/${cancelingAppointment.id}/cancel`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao cancelar agendamento.");
        return;
      }
      setCancelingAppointment(null);
      toast.success("Agendamento cancelado.");
      await fetchAppointments(filters, offset);
      fetch("/api/appointments/stats")
        .then((r) => r.json())
        .then((s) => {
          if (s.today != null) setStats(s);
        });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReschedule(date: string, startTime: string) {
    if (!reschedulingAppointment) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/appointments/${reschedulingAppointment.id}/reschedule`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date, start_time: startTime }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao reagendar.");
        return;
      }
      setReschedulingAppointment(null);
      toast.success("Agendamento reagendado e confirmado!");
      await fetchAppointments(filters, offset);
      fetch("/api/appointments/stats")
        .then((r) => r.json())
        .then((s) => {
          if (s.today != null) setStats(s);
        });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUnavailable(appt: AppointmentItem) {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appt.id}/cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Horário indisponível" }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao marcar como indisponível.");
        return;
      }
      toast.success("Agendamento marcado como indisponível.");
      await fetchAppointments(filters, offset);
      fetch("/api/appointments/stats")
        .then((r) => r.json())
        .then((s) => {
          if (s.today != null) setStats(s);
        });
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Agendamentos</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie todos os seus agendamentos.
        </p>
      </div>

      <div className="space-y-6">
        <StatsCards stats={stats} />

        <AppointmentFilters
          filters={filters}
          services={services}
          onChange={handleFilterChange}
        />

        <AppointmentTable
          appointments={appointments}
          loading={loading}
          onView={setViewingAppointment}
          onComplete={handleComplete}
          onCancel={setCancelingAppointment}
          onConfirm={handleConfirm}
          onReschedule={setReschedulingAppointment}
          onUnavailable={handleUnavailable}
          slug={slug}
          businessName={businessName}
        />

        <Pagination total={total} offset={offset} onPage={setOffset} />
      </div>

      {viewingAppointment && (
        <AppointmentDetailModal
          appointment={viewingAppointment}
          onClose={() => setViewingAppointment(null)}
          businessName={businessName}
        />
      )}

      {cancelingAppointment && (
        <CancelDialog
          appointment={cancelingAppointment}
          onConfirm={handleCancel}
          onClose={() => setCancelingAppointment(null)}
          loading={actionLoading}
        />
      )}

      {reschedulingAppointment && (
        <RescheduleModal
          appointment={reschedulingAppointment}
          onConfirm={handleReschedule}
          onClose={() => setReschedulingAppointment(null)}
          loading={actionLoading}
        />
      )}

    </div>
  );
}
