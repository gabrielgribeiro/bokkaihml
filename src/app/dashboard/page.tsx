import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { APP_URL, UPCOMING_APPOINTMENTS_LIMIT } from "@/lib/constants";
import CopyLinkButton from "./CopyLinkButton";
import AnalyticsSection from "./AnalyticsSection";
import { formatCurrency } from "@/lib/utils";
import { Scissors, Calendar, TrendingUp, Link2, ArrowRight, Clock, Star, Users } from "lucide-react";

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

  // Check team membership role
  const { data: membership } = await supabase
    .from("team_members")
    .select("role, accepted_at")
    .eq("professional_id", user.id)
    .not("accepted_at", "is", null)
    .limit(1)
    .maybeSingle();

  const teamRole = (membership?.role as string) ?? null;

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Sao_Paulo",
  });

  const [y, m] = today.split("-").map(Number);
  const monthStartStr = `${y}-${String(m).padStart(2, "0")}-01`;
  const monthEnd = new Date(y, m, 0);
  const monthEndStr = monthEnd.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

  const [
    { data: professional },
    { data: services },
    { data: upcomingAppointments },
    { count: todayCount },
    { data: monthAppointments },
    { data: reviews },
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
      .from("appointments")
      .select(
        "id, date, start_time, services(name, price_cents), clients(name)"
      )
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .gte("date", today)
      .neq("status", "cancelled")
      .order("date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(UPCOMING_APPOINTMENTS_LIMIT),
    supabase
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .eq("date", today)
      .neq("status", "cancelled"),
    supabase
      .from("appointments")
      .select("price_cents, service_id, services(price_cents)")
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .gte("date", monthStartStr)
      .lte("date", monthEndStr)
      .in("status", ["confirmed", "completed"]),
    supabase
      .from("reviews")
      .select("rating")
      .eq("professional_id", user.id),
  ]);

  const totalServices = services?.length ?? 0;
  const activeServices = services?.filter((s) => s.active).length ?? 0;
  const slug = professional?.slug ?? "";
  const appointmentsToday = todayCount ?? 0;
  const revenueMonth = (monthAppointments ?? []).reduce((sum, appt) => {
    // Use snapshot price if available, fallback to current service price
    if ((appt as { price_cents?: number | null }).price_cents != null)
      return sum + (appt as { price_cents: number }).price_cents;
    const svc = Array.isArray(appt.services) ? appt.services[0] : appt.services;
    return sum + ((svc as { price_cents: number } | null)?.price_cents ?? 0);
  }, 0);

  const totalReviews = reviews?.length ?? 0;
  const averageRating =
    totalReviews > 0
      ? reviews!.reduce((sum, r) => sum + (r.rating as number), 0) / totalReviews
      : 0;

  // Member-specific: count unique clients served
  let uniqueClientsServed = 0;
  if (teamRole === "member") {
    const { data: clientIds } = await supabase
      .from("appointments")
      .select("client_id")
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .in("status", ["confirmed", "completed"]);
    const unique = new Set((clientIds ?? []).map((a) => a.client_id));
    uniqueClientsServed = unique.size;
  }

  return {
    teamRole,
    totalServices,
    activeServices,
    slug,
    upcomingAppointments: upcomingAppointments ?? [],
    appointmentsToday,
    revenueMonth,
    averageRating,
    totalReviews,
    uniqueClientsServed,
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

  const isMember = data?.teamRole === "member";
  const profileUrl = data?.slug ? `${APP_URL}/${data.slug}` : null;

  // ── Member simplified dashboard ──────────────────────────────────────────
  if (isMember) {
    const memberCards = [
      {
        title: "Faturamento do mês",
        value: data != null ? formatCurrency(data.revenueMonth) : "—",
        sub: "confirmados + concluídos",
        icon: TrendingUp,
        color: "bg-purple-50 text-purple-600",
      },
      {
        title: "Agendamentos hoje",
        value: data?.appointmentsToday ?? 0,
        sub: "confirmados",
        icon: Calendar,
        color: "bg-emerald-50 text-emerald-600",
      },
      {
        title: "Avaliação",
        value:
          data != null && data.totalReviews > 0
            ? `${data.averageRating.toFixed(2)}/5`
            : "—",
        sub:
          data != null && data.totalReviews > 0
            ? `${data.totalReviews} avaliação${data.totalReviews !== 1 ? "ões" : ""}`
            : "sem avaliações",
        icon: Star,
        color: "bg-amber-50 text-amber-500",
      },
      {
        title: "Clientes atendidos",
        value: data?.uniqueClientsServed ?? 0,
        sub: "clientes únicos",
        icon: Users,
        color: "bg-blue-50 text-blue-600",
      },
    ];

    return (
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold text-foreground">Meu Painel</h1>
          <p className="mt-1 text-sm text-gray-500">
            Resumo do seu desempenho como membro da equipe.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 mb-8">
          {memberCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{card.title}</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">{card.value}</p>
                  <p className="mt-0.5 text-xs text-gray-400">{card.sub}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                  <card.icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Upcoming Appointments */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <Link
            href="/dashboard/appointments"
            className="flex items-center justify-between border-b border-gray-100 px-6 py-4 hover:bg-gray-50 transition-colors rounded-t-2xl"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
                <Calendar className="h-4 w-4 text-blue-600" />
              </div>
              <h2 className="font-heading font-semibold text-foreground">
                Próximos Agendamentos
              </h2>
            </div>
            <span className="flex items-center gap-1 text-xs font-medium text-secondary">
              Ver todos
              <ArrowRight className="h-3 w-3" />
            </span>
          </Link>

          {!data?.upcomingAppointments || data.upcomingAppointments.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-3">
                <Calendar className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-gray-500">Nenhum agendamento próximo</p>
              <p className="text-xs text-gray-400 mt-1">Seus próximos agendamentos aparecerão aqui</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {(data.upcomingAppointments as UpcomingAppointment[]).map((appt) => {
                const service = Array.isArray(appt.services) ? appt.services[0] : appt.services;
                const client = Array.isArray(appt.clients) ? appt.clients[0] : appt.clients;
                return (
                  <li key={appt.id} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                        {(client?.name?.charAt(0) ?? "?").toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground text-sm">{client?.name ?? "—"}</p>
                        <p className="truncate text-xs text-gray-500">{service?.name ?? "—"}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-foreground">{formatAppointmentDate(appt.date)}</p>
                      <div className="flex items-center justify-end gap-1 mt-0.5">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <p className="text-xs text-gray-400">{appt.start_time.slice(0, 5)}</p>
                      </div>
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

  // ── Owner / Admin / Independent — Full dashboard ─────────────────────────

  const statCards = [
    {
      title: "Serviços ativos",
      value: data?.activeServices ?? 0,
      sub: `de ${data?.totalServices ?? 0} total`,
      icon: Scissors,
      color: "bg-blue-50 text-blue-600",
      href: "/dashboard/services",
      linkLabel: "Gerenciar serviços",
    },
    {
      title: "Agendamentos hoje",
      value: data?.appointmentsToday ?? 0,
      sub: "confirmados",
      icon: Calendar,
      color: "bg-emerald-50 text-emerald-600",
      href: "/dashboard/appointments",
      linkLabel: "Ver agendamentos",
    },
    {
      title: "Faturamento do mês",
      value: data != null ? formatCurrency(data.revenueMonth) : "—",
      sub: "confirmados + concluídos",
      icon: TrendingUp,
      color: "bg-purple-50 text-purple-600",
      href: "/dashboard/appointments",
      linkLabel: "Ver detalhes",
    },
    {
      title: "Avaliação da loja",
      value:
        data != null && data.totalReviews > 0
          ? `${data.averageRating.toFixed(2)}/5`
          : "—",
      sub:
        data != null && data.totalReviews > 0
          ? `${data.totalReviews} cliente${data.totalReviews !== 1 ? "s" : ""}`
          : "sem avaliações",
      icon: Star,
      color: "bg-amber-50 text-amber-500",
      href: "/dashboard/reviews",
      linkLabel: "Ver detalhes",
    },
  ];

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">Início</h1>
        <p className="mt-1 text-sm text-gray-500">
          Bem-vindo ao seu painel de controle.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{card.value}</p>
                <p className="mt-0.5 text-xs text-gray-400">{card.sub}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
            <Link
              href={card.href}
              className="mt-4 flex items-center gap-1 text-xs font-medium text-secondary hover:underline"
            >
              {card.linkLabel}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        ))}

        {/* Profile link card */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-200 sm:col-span-2 lg:col-span-4">
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-500">Seu link público</p>
              {profileUrl ? (
                <p className="mt-2 truncate text-sm font-semibold text-foreground">
                  {profileUrl}
                </p>
              ) : (
                <p className="mt-2 text-sm text-gray-400">Perfil não configurado</p>
              )}
            </div>
            <div className="ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Link2 className="h-5 w-5" />
            </div>
          </div>
          {profileUrl && (
            <div className="mt-4">
              <CopyLinkButton url={profileUrl} />
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <Link
          href="/dashboard/appointments"
          className="flex items-center justify-between border-b border-gray-100 px-6 py-4 hover:bg-gray-50 transition-colors rounded-t-2xl"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <h2 className="font-heading font-semibold text-foreground">
              Próximos Agendamentos
            </h2>
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-secondary">
            Ver todos
            <ArrowRight className="h-3 w-3" />
          </span>
        </Link>

        {!data?.upcomingAppointments || data.upcomingAppointments.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-3">
              <Calendar className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-gray-500">Nenhum agendamento próximo</p>
            <p className="text-xs text-gray-400 mt-1">Seus próximos agendamentos aparecerão aqui</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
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
                  className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                      {(client?.name?.charAt(0) ?? "?").toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground text-sm">
                        {client?.name ?? "—"}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {service?.name ?? "—"}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {formatAppointmentDate(appt.date)}
                    </p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <p className="text-xs text-gray-400">
                        {appt.start_time.slice(0, 5)}
                      </p>
                    </div>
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

      {/* Analytics */}
      <AnalyticsSection />
    </div>
  );
}
