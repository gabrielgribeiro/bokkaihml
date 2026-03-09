"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { formatCurrency, formatPhone } from "@/lib/utils";
import { APP_URL } from "@/lib/constants";
import { NewAppointmentModal } from "@/components/appointments/NewAppointmentModal";
import { ClientRatingModal } from "@/components/appointments/ClientRatingModal";
import { DateInputBR } from "@/components/ui/date-input-br";
import {
  MoreVertical,
  Eye,
  CheckCircle2,
  CalendarClock,
  XCircle,
  Ban,
  UserCheck,
  Plus,
  ChevronLeft,
  ChevronRight,
  Car,
  Home,
} from "lucide-react";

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
  service_mode?: string | null;
  client_address?: string | null;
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
  duration_minutes?: number;
  active?: boolean;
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
  onSearchChange,
}: {
  filters: Filters;
  services: ServiceOption[];
  onChange: (f: Partial<Filters>) => void;
  onSearchChange?: (value: string) => void;
}) {
  const [searchInput, setSearchInput] = useState(filters.search);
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
          <DateInputBR
            value={filters.date_from}
            onChange={(val) => onChange({ date_from: val })}
            className="w-28 rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500">Até</label>
          <DateInputBR
            value={filters.date_to}
            onChange={(val) => onChange({ date_to: val })}
            className="w-28 rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            if (onSearchChange) onSearchChange(e.target.value);
          }}
          className="min-w-[180px] rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {(filters.date_from ||
          filters.date_to ||
          filters.service_id ||
          searchInput) && (
          <button
            onClick={() => {
              setSearchInput("");
              onChange({ date_from: "", date_to: "", service_id: "", search: "" });
            }}
            className="text-xs font-medium text-gray-500 hover:text-gray-800 underline"
          >
            Limpar filtros
          </button>
        )}
      </div>
    </div>
  );
}

// ── Actions Dropdown ──────────────────────────────────────────────────────────

interface ActionItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  color: string;
  href?: undefined;
}

interface ActionLink {
  label: string;
  icon: React.ReactNode;
  href: string;
  color: string;
  onClick?: undefined;
}

type ActionOption = ActionItem | ActionLink;

function ActionsDropdown({ actions }: { actions: ActionOption[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function handleToggle() {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.right });
    }
    setOpen((v) => !v);
  }

  if (actions.length === 0) return null;

  return (
    <div ref={ref} className="relative inline-flex">
      <button
        ref={btnRef}
        onClick={handleToggle}
        className="inline-flex items-center justify-center rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <div
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 -translate-x-full min-w-[180px] rounded-xl border border-gray-200 bg-white py-1 shadow-lg animate-in fade-in slide-in-from-top-1 duration-150"
        >          {actions.map((action) =>
            action.href ? (
              <a
                key={action.label}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-50 ${action.color}`}
              >
                {action.icon}
                {action.label}
              </a>
            ) : (
              <button
                key={action.label}
                onClick={() => {
                  setOpen(false);
                  action.onClick?.();
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-50 ${action.color}`}
              >
                {action.icon}
                {action.label}
              </button>
            )
          )}
        </div>
      )}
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
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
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
          <tbody className="divide-y divide-gray-50">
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

              const actions: ActionOption[] = [
                {
                  label: "Detalhes",
                  icon: <Eye className="h-4 w-4" />,
                  onClick: () => onView(appt),
                  color: "text-primary",
                },
              ];

              if (isPending) {
                actions.push(
                  {
                    label: "Aprovar",
                    icon: <CheckCircle2 className="h-4 w-4" />,
                    onClick: () => onConfirm(appt),
                    color: "text-green-600",
                  },
                  {
                    label: "Reagendar",
                    icon: <CalendarClock className="h-4 w-4" />,
                    onClick: () => onReschedule(appt),
                    color: "text-amber-600",
                  },
                  {
                    label: "Indisponível",
                    icon: <XCircle className="h-4 w-4" />,
                    onClick: () => onUnavailable(appt),
                    color: "text-red-600",
                  }
                );
              }

              if (canAct) {
                actions.push({
                  label: "Compareceu",
                  icon: <UserCheck className="h-4 w-4" />,
                  onClick: () => onComplete(appt),
                  color: "text-blue-600",
                });
                if (isFuture) {
                  actions.push({
                    label: "Cancelar",
                    icon: <Ban className="h-4 w-4" />,
                    onClick: () => onCancel(appt),
                    color: "text-red-600",
                  });
                }
              }

              return (
                <tr key={appt.id} className="hover:bg-gray-50/50 transition-colors">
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
                    <span className="flex items-center gap-1.5">
                      {appt.service_mode === "domicilio" && (
                        <span title="A domicílio">
                          <Car className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                        </span>
                      )}
                      {appt.service_mode === "presencial" && (
                        <span title="Presencial">
                          <Home className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                        </span>
                      )}
                      {service?.name ?? "—"}
                    </span>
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
                    <ActionsDropdown actions={actions} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-gray-50 md:hidden">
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
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500">
                    {appt.service_mode === "domicilio" && (
                      <span title="A domicílio">
                        <Car className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                      </span>
                    )}
                    {appt.service_mode === "presencial" && (
                      <span title="Presencial">
                        <Home className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                      </span>
                    )}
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-primary hover:bg-blue-50 transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Detalhes
                </button>
                {isPending && (
                  <>
                    <button
                      onClick={() => onConfirm(appt)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-50 transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Aprovar
                    </button>
                    <button
                      onClick={() => onReschedule(appt)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-medium text-amber-600 hover:bg-amber-50 transition-colors"
                    >
                      <CalendarClock className="h-3.5 w-3.5" />
                      Reagendar
                    </button>
                    <button
                      onClick={() => onUnavailable(appt)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Indisponível
                    </button>
                  </>
                )}
                {canAct && (
                  <>
                    <button
                      onClick={() => onComplete(appt)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Compareceu
                    </button>
                    {isFuture && (
                      <button
                        onClick={() => onCancel(appt)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Ban className="h-3.5 w-3.5" />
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
    { label: "Telefone", value: formatPhone(client?.phone) || "Não informado" },
    { label: "Serviço", value: service?.name },
    {
      label: "Tipo de atendimento",
      value:
        appointment.service_mode === "domicilio"
          ? "A domicílio"
          : appointment.service_mode === "presencial"
          ? "Presencial"
          : appointment.service_mode ?? undefined,
    },
    {
      label: "Endereço do cliente",
      value: appointment.client_address ?? undefined,
    },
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
          <p className="text-xs text-gray-400">
            Lembretes são enviados automaticamente por e-mail.
          </p>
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
          // API returns string[], convert to {time, available} objects
          setSlots(
            (data.slots ?? []).map((t: string) => ({ time: t, available: true }))
          );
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
            <DateInputBR
              min={today}
              value={selectedDate}
              onChange={(val) => { setSelectedDate(val); setSelectedTime(""); }}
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

// ── Day Timeline ──────────────────────────────────────────────────────────────

const MONTHS_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const DAYS_FULL_PT = [
  "Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado",
];

interface DayTimelineProps {
  onConfirm: (appt: AppointmentItem) => void;
  onCancel: (appt: AppointmentItem) => void;
  onReschedule: (appt: AppointmentItem) => void;
  onView: (appt: AppointmentItem) => void;
  refreshKey?: number;
}

function DayTimeline({ onConfirm, onCancel, onReschedule, onView, refreshKey = 0 }: DayTimelineProps) {
  const todayStr = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Sao_Paulo",
  });
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calYear, setCalYear] = useState(() => parseInt(todayStr.slice(0, 4)));
  const [calMonth, setCalMonth] = useState(() => parseInt(todayStr.slice(5, 7)) - 1);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(false);
  // Dates with appointments (for dot indicators)
  const [datesWithAppts, setDatesWithAppts] = useState<Set<string>>(new Set());

  // Fetch appointments for selected date
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      status: "all",
      date_from: selectedDate,
      date_to: selectedDate,
      limit: "100",
    });
    fetch(`/api/appointments?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setAppointments(data.appointments ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedDate, refreshKey]);

  // Fetch appointments for current calendar month for dot indicators
  useEffect(() => {
    const from = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-01`;
    const lastDay = new Date(calYear, calMonth + 1, 0).getDate();
    const to = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    const params = new URLSearchParams({ status: "all", date_from: from, date_to: to, limit: "100" });
    fetch(`/api/appointments?${params}`)
      .then((r) => r.json())
      .then((data) => {
        const dates = new Set<string>(
          (data.appointments ?? []).map((a: AppointmentItem) => a.date)
        );
        setDatesWithAppts(dates);
      });
  }, [calYear, calMonth]);

  // Build calendar grid
  const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay(); // 0=Sun
  // shift so week starts on Monday
  const startOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Build hourly timeline (07:00–22:00)
  const hours = Array.from({ length: 16 }, (_, i) => i + 7);

  function getApptsForHour(hour: number) {
    return appointments.filter((a) => {
      const h = parseInt(a.start_time.slice(0, 2));
      return h === hour;
    });
  }

  const [selDateY, selDateM, selDateD] = selectedDate.split("-").map(Number);
  const selectedDayOfWeek = new Date(selDateY, selDateM - 1, selDateD).getDay();

  return (
    <div className="space-y-4">
      {/* Mini Calendar */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        {/* Month header */}
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              const d = new Date(calYear, calMonth - 1, 1);
              setCalYear(d.getFullYear());
              setCalMonth(d.getMonth());
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-foreground">
            {MONTHS_PT[calMonth]} {calYear}
          </span>
          <button
            onClick={() => {
              const d = new Date(calYear, calMonth + 1, 1);
              setCalYear(d.getFullYear());
              setCalMonth(d.getMonth());
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Day headers (Mon–Sun) */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
            <div key={d} className="text-center text-[10px] font-semibold text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;
            const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === todayStr;
            const hasDot = datesWithAppts.has(dateStr);
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                className={`relative flex flex-col items-center justify-center rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-secondary text-white"
                    : isToday
                    ? "bg-secondary/10 text-secondary font-semibold"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {day}
                {hasDot && (
                  <span
                    className={`mt-0.5 h-1 w-1 rounded-full ${
                      isSelected ? "bg-white" : "bg-secondary"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Hoje button */}
        <div className="mt-3 flex justify-center">
          <button
            onClick={() => {
              const now = new Date();
              setSelectedDate(todayStr);
              setCalYear(now.getFullYear());
              setCalMonth(now.getMonth());
            }}
            className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Hoje
          </button>
        </div>
      </div>

      {/* Day title */}
      <div>
        <h3 className="font-heading text-base font-semibold text-foreground">
          📅 {DAYS_FULL_PT[selectedDayOfWeek]},{" "}
          {selDateD} de {MONTHS_PT[selDateM - 1]} de {selDateY}
        </h3>
        <p className="text-sm text-gray-500">
          {appointments.length === 0 ? "Sem agendamentos" : `${appointments.length} agendamento${appointments.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-gray-500 shadow-sm">
          Carregando agenda…
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {hours.map((hour) => {
            const hourAppts = getApptsForHour(hour);
            const timeLabel = `${String(hour).padStart(2, "0")}:00`;
            return (
              <div key={hour} className="flex border-b border-gray-50 last:border-b-0 min-h-[52px]">
                <div className="w-14 shrink-0 flex items-start justify-end pr-3 pt-3 text-xs text-gray-400 font-medium">
                  {timeLabel}
                </div>
                <div className="flex-1 py-1.5 pr-3 space-y-1.5 border-l border-gray-100">
                  {hourAppts.length === 0 ? (
                    <div className="h-8 flex items-center">
                      <span className="text-xs text-gray-300 italic pl-2">disponível</span>
                    </div>
                  ) : (
                    hourAppts.map((appt) => {
                      const service = Array.isArray(appt.services) ? appt.services[0] : appt.services;
                      const client = Array.isArray(appt.clients) ? appt.clients[0] : appt.clients;
                      const isFuture = appt.date >= todayStr;
                      const canAct = appt.status === "confirmed";
                      const isPending = appt.status === "pending";
                      return (
                        <div
                          key={appt.id}
                          className={`rounded-lg border px-3 py-2 text-sm ${
                            appt.status === "cancelled"
                              ? "border-gray-200 bg-gray-50"
                              : "border-secondary/30 bg-secondary/10"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {appt.start_time.slice(0, 5)} — {client?.name ?? "—"}
                              </p>
                              <p className="flex items-center gap-1 text-xs text-gray-500 truncate">
                                {appt.service_mode === "domicilio" && (
                                  <span title="A domicílio"><Car className="h-3 w-3 shrink-0 text-amber-500" /></span>
                                )}
                                {appt.service_mode === "presencial" && (
                                  <span title="Presencial"><Home className="h-3 w-3 shrink-0 text-blue-400" /></span>
                                )}
                                {service?.name ?? "—"}
                              </p>
                            </div>
                            <StatusBadge status={appt.status} />
                          </div>
                          {appt.status !== "cancelled" && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <button
                                onClick={() => onView(appt)}
                                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-primary bg-blue-50 hover:bg-blue-100 transition-colors"
                              >
                                <Eye className="h-3 w-3" />
                                Detalhes
                              </button>
                              {isPending && (
                                <>
                                  <button
                                    onClick={() => onConfirm(appt)}
                                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 transition-colors"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    Aprovar
                                  </button>
                                  <button
                                    onClick={() => onReschedule(appt)}
                                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors"
                                  >
                                    <CalendarClock className="h-3 w-3" />
                                    Reagendar
                                  </button>
                                </>
                              )}
                              {canAct && isFuture && (
                                <button
                                  onClick={() => onCancel(appt)}
                                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                                >
                                  <Ban className="h-3 w-3" />
                                  Cancelar
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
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
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [slug, setSlug] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [viewingAppointment, setViewingAppointment] =
    useState<AppointmentItem | null>(null);
  const [cancelingAppointment, setCancelingAppointment] =
    useState<AppointmentItem | null>(null);
  const [reschedulingAppointment, setReschedulingAppointment] =
    useState<AppointmentItem | null>(null);
  const [ratingAppt, setRatingAppt] = useState<AppointmentItem | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [timelineRefreshKey, setTimelineRefreshKey] = useState(0);
  const [showNewModal, setShowNewModal] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "timeline">("list");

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
        setProfessionalId(json.professional?.id ?? "");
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
    setOffset(0);
  }

  // Debounced search: separate from filters to avoid API call per keystroke
  function handleSearchChange(value: string) {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      handleFilterChange({ search: value });
    }, 300);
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
      setTimelineRefreshKey((k) => k + 1);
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

  function handleComplete(appt: AppointmentItem) {
    setRatingAppt(appt);
  }

  async function handleSubmitRating(appt: AppointmentItem, rating: number | null) {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appt.id}/complete`, {
        method: "PATCH",
        headers: rating ? { "Content-Type": "application/json" } : {},
        body: rating ? JSON.stringify({ client_rating: rating }) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao concluir agendamento.");
        return;
      }
      setRatingAppt(null);
      toast.success("Agendamento marcado como concluído!");
      setTimelineRefreshKey((k) => k + 1);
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
      setTimelineRefreshKey((k) => k + 1);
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
      setTimelineRefreshKey((k) => k + 1);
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
      setTimelineRefreshKey((k) => k + 1);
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
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Agendamentos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie todos os seus agendamentos.
          </p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-secondary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Novo Encaixe
        </button>
      </div>

      <div className="space-y-6">
        <StatsCards stats={stats} />

        {/* View mode toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === "list"
                ? "border-primary bg-primary text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            📋 Lista
          </button>
          <button
            onClick={() => setViewMode("timeline")}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === "timeline"
                ? "border-primary bg-primary text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            📅 Agenda
          </button>
        </div>

        {viewMode === "list" ? (
          <>
            <AppointmentFilters
              filters={filters}
              services={services}
              onChange={handleFilterChange}
              onSearchChange={handleSearchChange}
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
          </>
        ) : (
          <DayTimeline
            onConfirm={handleConfirm}
            onCancel={setCancelingAppointment}
            onReschedule={setReschedulingAppointment}
            onView={setViewingAppointment}
            refreshKey={timelineRefreshKey}
          />
        )}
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

      {ratingAppt && (
        <ClientRatingModal
          appointment={ratingAppt}
          onConfirm={(rating) => handleSubmitRating(ratingAppt, rating)}
          onSkip={() => handleSubmitRating(ratingAppt, null)}
          onClose={() => setRatingAppt(null)}
          loading={actionLoading}
        />
      )}

      {showNewModal && professionalId && (
        <NewAppointmentModal
          professionalId={professionalId}
          services={services.filter((s) => s.active !== false).map((s) => ({
            id: s.id,
            name: s.name,
            duration_minutes: s.duration_minutes ?? 30,
          }))}
          onSuccess={async () => {
            setShowNewModal(false);
            await fetchAppointments(filters, offset);
            fetch("/api/appointments/stats")
              .then((r) => r.json())
              .then((s) => { if (s.today != null) setStats(s); });
          }}
          onClose={() => setShowNewModal(false)}
        />
      )}

    </div>
  );
}
