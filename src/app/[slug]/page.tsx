import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { cache } from "react";
import BookingWizard from "./BookingWizard";

interface Props {
  params: Promise<{ slug: string }>;
}

const getProfessionalData = cache(async (slug: string) => {
  const supabase = await createClient();

  const { data: professional } = await supabase
    .from("professionals")
    .select(
      "id, name, business_name, slug, business_type, description, about, address, phone, logo_url, theme_color, instagram, facebook, website, cancellation_policy_minutes, slot_interval_minutes, service_mode"
    )
    .eq("slug", slug)
    .single();

  if (!professional) return null;

  const [
    { data: services },
    { data: availability },
    { data: blockedDates },
    { data: teamData },
  ] = await Promise.all([
    supabase
      .from("services")
      .select("id, name, duration_minutes, price_cents, show_price, image_url, photos, description, category")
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
    supabase
      .from("teams")
      .select("id")
      .eq("owner_id", professional.id)
      .maybeSingle(),
  ]);

  // Fetch accepted team members (excluding the owner, shown separately as default option)
  let teamMembers: { id: string; professional_id: string; professional: { id: string; name: string; slug: string; logo_url: string | null } | null }[] = [];
  if (teamData) {
    const { data: members } = await supabase
      .from("team_members")
      .select("id, professional_id, professionals(id, name, slug, logo_url)")
      .eq("team_id", teamData.id)
      .not("accepted_at", "is", null)
      .neq("professional_id", professional.id);
    teamMembers = (members ?? []).map((m) => ({
      ...m,
      professional: Array.isArray(m.professionals) ? m.professionals[0] : m.professionals,
    })) as typeof teamMembers;
  }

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
    teamMembers,
  };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const data = await getProfessionalData(slug);

  if (data) {
    return {
      title: `Agendar com ${data.professional.business_name} | Bokkai`,
      description: `Agende online com ${data.professional.business_name}. ${data.professional.description ?? ""}`.trim(),
    };
  }

  return { title: "Profissional não encontrado | Bokkai" };
}

export default async function BookingPage({ params }: Props) {
  const { slug } = await params;

  const data = await getProfessionalData(slug);

  if (data) {
    return (
      <BookingWizard
        professional={data.professional}
        services={data.services}
        activeDaysOfWeek={data.activeDaysOfWeek}
        blockedDates={data.blockedDates}
        teamMembers={data.teamMembers}
      />
    );
  }

  notFound();
}
