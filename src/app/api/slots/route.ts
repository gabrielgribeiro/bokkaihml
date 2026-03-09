import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { calculateSlots } from "@/lib/slots";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const professionalId = searchParams.get("professional_id");
    const serviceId = searchParams.get("service_id");
    const date = searchParams.get("date");

    if (!professionalId || !serviceId || !date) {
      return NextResponse.json(
        { error: "professional_id, service_id e date são obrigatórios." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const adminClient = createAdminClient();

    const [
      { data: service },
      { data: professional },
    ] = await Promise.all([
      supabase
        .from("services")
        .select("duration_minutes")
        .eq("id", serviceId)
        .eq("active", true)
        .single(),
      supabase
        .from("professionals")
        .select("slot_interval_minutes")
        .eq("id", professionalId)
        .single(),
    ]);

    if (!service) {
      return NextResponse.json(
        { error: "Serviço não encontrado." },
        { status: 404 }
      );
    }

    if (!professional) {
      return NextResponse.json(
        { error: "Profissional não encontrado." },
        { status: 404 }
      );
    }

    // Get day of week from date string (avoid timezone issues by parsing directly)
    const [year, month, day] = date.split("-").map(Number);
    const dayOfWeek = new Date(year, month - 1, day).getDay();

    const [
      { data: availability },
      { data: appointments },
      { data: blockedDates },
    ] = await Promise.all([
      supabase
        .from("availability")
        .select("*")
        .eq("professional_id", professionalId)
        .eq("day_of_week", dayOfWeek)
        .maybeSingle(),
      adminClient
        .from("appointments")
        .select("start_time, end_time")
        .eq("professional_id", professionalId)
        .eq("date", date)
        .neq("status", "cancelled"),
      supabase
        .from("blocked_dates")
        .select("date, start_time, end_time")
        .eq("professional_id", professionalId),
    ]);

    const slots = calculateSlots({
      date,
      serviceDurationMinutes: service.duration_minutes,
      availability: availability ?? null,
      slotIntervalMinutes: professional.slot_interval_minutes,
      existingAppointments: appointments ?? [],
      blockedDates: (blockedDates ?? []).map((b: { date: string; start_time: string | null; end_time: string | null }) => ({
        date: b.date,
        start_time: b.start_time,
        end_time: b.end_time,
      })),
    });

    return NextResponse.json(
      { slots: slots.map((s) => s.time) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
