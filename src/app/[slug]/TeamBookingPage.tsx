"use client";

import { useState } from "react";
import BookingWizard from "./BookingWizard";

interface TeamMemberPublic {
  id: string;
  professional_id: string;
  role: string;
  professional: {
    id: string;
    name: string;
    business_name: string;
    slug: string;
    logo_url?: string | null;
  } | null;
}

interface TeamPublic {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
}

interface ProfessionalData {
  id: string;
  name: string;
  business_name: string;
  slug: string;
  business_type: string;
  description?: string;
  address?: string;
  phone?: string;
  logo_url?: string;
  cancellation_policy_minutes: number;
  slot_interval_minutes: number;
}

interface ServiceData {
  id: string;
  name: string;
  duration_minutes: number;
  price_cents: number;
}

interface BookingData {
  professional: ProfessionalData;
  services: ServiceData[];
  activeDaysOfWeek: number[];
  blockedDates: string[];
}

interface TeamBookingPageProps {
  team: TeamPublic;
  members: TeamMemberPublic[];
}

export default function TeamBookingPage({ team, members }: TeamBookingPageProps) {
  const [selectedMember, setSelectedMember] = useState<TeamMemberPublic | null>(null);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function selectProfessional(member: TeamMemberPublic) {
    if (!member.professional) return;
    setLoading(true);
    setError("");
    setSelectedMember(member);
    try {
      const proSlug = member.professional.slug;
      const res = await fetch(`/api/professionals/${proSlug}`);
      const json = await res.json();
      if (!res.ok || !json.professional) {
        setError("Não foi possível carregar os dados do profissional.");
        return;
      }

      setBookingData({
        professional: json.professional,
        services: json.services ?? [],
        activeDaysOfWeek: json.activeDaysOfWeek ?? [],
        blockedDates: json.blockedDates ?? [],
      });
    } catch {
      setError("Erro ao carregar profissional.");
    } finally {
      setLoading(false);
    }
  }

  if (bookingData && selectedMember) {
    return (
      <BookingWizard
        professional={bookingData.professional}
        services={bookingData.services}
        activeDaysOfWeek={bookingData.activeDaysOfWeek}
        blockedDates={bookingData.blockedDates}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary">{team.name}</h1>
          <p className="mt-2 text-gray-500">
            Escolha o profissional com quem deseja agendar
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {members.map((member) => {
            if (!member.professional) return null;
            const pro = member.professional;
            const isLoading =
              loading && selectedMember?.id === member.id;

            return (
              <button
                key={member.id}
                onClick={() => selectProfessional(member)}
                disabled={loading}
                className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm transition-all hover:border-secondary hover:shadow-md active:scale-95 disabled:opacity-60"
              >
                {/* Avatar */}
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  {pro.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pro.logo_url}
                      alt={pro.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-primary">
                      {pro.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{pro.name}</p>
                  <p className="mt-0.5 text-sm text-gray-500">
                    {pro.business_name}
                  </p>
                  {isLoading && (
                    <p className="mt-1 text-xs text-secondary">
                      Carregando…
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {members.length === 0 && (
          <div className="rounded-xl border bg-white p-10 text-center text-gray-500 shadow-sm">
            Nenhum profissional disponível no momento.
          </div>
        )}
      </div>
    </div>
  );
}
