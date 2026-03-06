import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import BookingWizard from "./BookingWizard";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getProfessionalData(slug: string) {
  const supabase = await createClient();

  const { data: professional } = await supabase
    .from("professionals")
    .select(
      "id, name, business_name, slug, business_type, description, address, phone, logo_url, cancellation_policy_minutes, slot_interval_minutes"
    )
    .eq("slug", slug)
    .single();

  if (!professional) return null;

  const [{ data: services }, { data: availability }, { data: blockedDates }] =
    await Promise.all([
      supabase
        .from("services")
        .select("id, name, duration_minutes, price_cents")
        .eq("professional_id", professional.id)
        .eq("active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("availability")
        .select("day_of_week, active")
        .eq("professional_id", professional.id)
        .eq("active", true),
      supabase
        .from("blocked_dates")
        .select("date")
        .eq("professional_id", professional.id),
    ]);

  const activeDaysOfWeek = (availability ?? []).map(
    (a: { day_of_week: number }) => a.day_of_week
  );
  const blockedDatesList = (blockedDates ?? []).map(
    (b: { date: string }) => b.date
  );

  return {
    professional,
    services: services ?? [],
    activeDaysOfWeek,
    blockedDates: blockedDatesList,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProfessionalData(slug);

  if (!data) {
    return { title: "Profissional não encontrado | Bokkai" };
  }

  return {
    title: `Agendar com ${data.professional.business_name} | Bokkai`,
    description: `Agende online com ${data.professional.business_name}. ${data.professional.description ?? ""}`.trim(),
  };
}

export default async function BookingPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProfessionalData(slug);

  if (!data) {
    notFound();
  }

  return (
    <BookingWizard
      professional={data.professional}
      services={data.services}
      activeDaysOfWeek={data.activeDaysOfWeek}
      blockedDates={data.blockedDates}
    />
  );
}
