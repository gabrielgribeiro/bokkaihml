import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { APP_URL, UPCOMING_APPOINTMENTS_LIMIT } from "@/lib/constants";
import CopyLinkButton from "./CopyLinkButton";
import { formatCurrency } from "@/lib/utils";

interface UpcomingAppointment {
  id: string;
  date: string;
  start_time: string;
  services: { name: string; price_cents: number } | { name: string; price_cents: number }[] | null;
  clients: { name: string } | { name: string }[] | null;
}

async function getDashboardData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const today = new Date().toISOString().slice(0, 10);

  const [
    { data: professional },
    { data: services },
    { data: availability },
    { data: blockedDates },
    { data: upcomingAppointments },
  ] = await Promise.all([
    supabase
      .from("professionals")
      .select("slug")
      .eq("id", user.id)
      .single(),
    supabase
      .from("services")
      .select("id, active")
      .eq("professional_id", user.id),
    supabase
      .from("availability")
      .select("id, active")
      .eq("professional_id", user.id),
    supabase
      .from("blocked_dates")
      .select("id, date")
      .eq("professional_id", user.id)
      .gte("date", today),
    supabase
      .from("appointments")
      .select(
        "id, date, start_time, services(name, price_cents), clients(name)"
      )
      .eq("professional_id", user.id)
      .gte("date", today)
      .neq("status", "cancelled")
      .order("date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(UPCOMING_APPOINTMENTS_LIMIT),
  ]);

  const totalServices = services?.length ?? 0;
  const activeServices = services?.filter((s) => s.active).length ?? 0;
  const availabilityConfigured = (availability?.length ?? 0) > 0;
  const upcomingBlockedDates = blockedDates?.length ?? 0;
  const slug = professional?.slug ?? "";

  return {
    totalServices,
    activeServices,
    availabilityConfigured,
    upcomingBlockedDates,
    slug,
    upcomingAppointments: upcomingAppointments ?? [],
  };
}

function formatAppointmentDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  const profileUrl = data?.slug ? `${APP_URL}/${data.slug}` : null;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-foreground">Início</h1>
      <p className="mt-1 text-sm text-gray-500">
        Bem-vindo ao seu painel de controle.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Services card */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💇</span>
            <h3 className="text-sm font-medium text-gray-500">
              Serviços ativos
            </h3>
          </div>
          <p className="mt-3 text-3xl font-bold text-primary">
            {data?.activeServices ?? 0}
            <span className="text-base font-normal text-gray-400">
              {" "}/ {data?.totalServices ?? 0}
            </span>
          </p>
          <Link
            href="/dashboard/services"
            className="mt-3 block text-xs font-medium text-secondary hover:underline"
          >
            Gerenciar Serviços →
          </Link>
        </div>

        {/* Availability card */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📅</span>
            <h3 className="text-sm font-medium text-gray-500">
              Disponibilidade
            </h3>
          </div>
          <p className="mt-3 text-lg font-semibold text-primary">
            {data?.availabilityConfigured ? "Configurada" : "Não configurada"}
          </p>
          <Link
            href="/dashboard/availability"
            className="mt-3 block text-xs font-medium text-secondary hover:underline"
          >
            Configurar Horários →
          </Link>
        </div>

        {/* Blocked dates card */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚫</span>
            <h3 className="text-sm font-medium text-gray-500">
              Datas bloqueadas
            </h3>
          </div>
          <p className="mt-3 text-3xl font-bold text-primary">
            {data?.upcomingBlockedDates ?? 0}
            <span className="text-sm font-normal text-gray-400"> próximas</span>
          </p>
          <Link
            href="/dashboard/availability"
            className="mt-3 block text-xs font-medium text-secondary hover:underline"
          >
            Gerenciar Bloqueios →
          </Link>
        </div>

        {/* Link card */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔗</span>
            <h3 className="text-sm font-medium text-gray-500">Seu link</h3>
          </div>
          {profileUrl ? (
            <div className="mt-3">
              <p className="truncate text-sm font-medium text-foreground">
                {profileUrl}
              </p>
              <CopyLinkButton url={profileUrl} />
            </div>
          ) : (
            <p className="mt-3 text-sm text-gray-400">
              Perfil não configurado
            </p>
          )}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="mt-8 rounded-xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <h2 className="font-semibold text-foreground">
              Próximos Agendamentos
            </h2>
          </div>
          <Link
            href="/dashboard/appointments"
            className="text-xs font-medium text-secondary hover:underline"
          >
            Ver todos →
          </Link>
        </div>

        {!data?.upcomingAppointments || data.upcomingAppointments.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-gray-400">
            Nenhum agendamento próximo.
          </div>
        ) : (
          <ul className="divide-y">
            {(data.upcomingAppointments as UpcomingAppointment[]).map((appt) => {
              const service = Array.isArray(appt.services)
                ? appt.services[0]
                : appt.services;
              const client = Array.isArray(appt.clients)
                ? appt.clients[0]
                : appt.clients;
              return (
                <li
                  key={appt.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {client?.name ?? "—"}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-gray-500">
                      {service?.name ?? "—"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {formatAppointmentDate(appt.date)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {appt.start_time.slice(0, 5)}
                    </p>
                    {service?.price_cents != null && (
                      <p className="text-xs font-medium text-secondary">
                        {formatCurrency(service.price_cents)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
