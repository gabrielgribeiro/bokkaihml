import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { APP_URL } from "@/lib/constants";
import CopyLinkButton from "./CopyLinkButton";

async function getDashboardData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [
    { data: professional },
    { data: services },
    { data: availability },
    { data: blockedDates },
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
      .gte("date", new Date().toISOString().slice(0, 10)),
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
  };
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
    </div>
  );
}
