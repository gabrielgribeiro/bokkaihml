import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { calculateSlots } from "@/lib/slots";
import { UPCOMING_APPOINTMENTS_LIMIT } from "@/lib/constants";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const today = new Date().toISOString().slice(0, 10);

    const { data, error } = await supabase
      .from("appointments")
      .select(
        "id, date, start_time, end_time, status, notes, services(name), clients(name, email, phone)"
      )
      .eq("professional_id", user.id)
      .gte("date", today)
      .neq("status", "cancelled")
      .order("date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(UPCOMING_APPOINTMENTS_LIMIT);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ appointments: data ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      professional_id,
      service_id,
      date,
      start_time,
      client_name,
      client_email,
      client_phone,
      notes,
    } = await request.json();

    if (
      !professional_id ||
      !service_id ||
      !date ||
      !start_time ||
      !client_name ||
      !client_email
    ) {
      return NextResponse.json(
        { error: "Dados obrigatórios não fornecidos." },
        { status: 400 }
      );
    }

    const [{ data: service }, { data: professional }] = await Promise.all([
      supabase
        .from("services")
        .select("*")
        .eq("id", service_id)
        .eq("professional_id", professional_id)
        .eq("active", true)
        .single(),
      supabase
        .from("professionals")
        .select("slot_interval_minutes")
        .eq("id", professional_id)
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

    // Compute end_time
    const [h, m] = start_time.split(":").map(Number);
    const endTotal = h * 60 + m + service.duration_minutes;
    const end_time = `${Math.floor(endTotal / 60).toString().padStart(2, "0")}:${(endTotal % 60).toString().padStart(2, "0")}`;

    // Race condition protection: verify slot is still available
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
        .eq("professional_id", professional_id)
        .eq("day_of_week", dayOfWeek)
        .maybeSingle(),
      supabase
        .from("appointments")
        .select("start_time, end_time")
        .eq("professional_id", professional_id)
        .eq("date", date)
        .neq("status", "cancelled"),
      supabase
        .from("blocked_dates")
        .select("date")
        .eq("professional_id", professional_id),
    ]);

    const availableSlots = calculateSlots({
      date,
      serviceDurationMinutes: service.duration_minutes,
      availability: availability ?? null,
      slotIntervalMinutes: professional.slot_interval_minutes,
      existingAppointments: appointments ?? [],
      blockedDates: (blockedDates ?? []).map((b: { date: string }) => b.date),
    });

    const isAvailable = availableSlots.some((s) => s.time === start_time);
    if (!isAvailable) {
      return NextResponse.json(
        {
          error:
            "Este horário não está mais disponível. Por favor, escolha outro.",
        },
        { status: 409 }
      );
    }

    // Upsert client by email
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .upsert(
        { email: client_email, name: client_name, phone: client_phone ?? null },
        { onConflict: "email" }
      )
      .select()
      .single();

    if (clientError || !client) {
      return NextResponse.json(
        { error: "Erro ao registrar cliente." },
        { status: 500 }
      );
    }

    // Create appointment
    const { data: appointment, error: apptError } = await supabase
      .from("appointments")
      .insert({
        professional_id,
        service_id,
        client_id: client.id,
        date,
        start_time,
        end_time,
        status: "confirmed",
        notes: notes ?? null,
      })
      .select()
      .single();

    if (apptError) {
      return NextResponse.json({ error: apptError.message }, { status: 500 });
    }

    return NextResponse.json({ appointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
