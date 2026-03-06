import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { calculateSlots } from "@/lib/slots";
import {
  sendAppointmentConfirmationToClient,
  sendAppointmentNotificationToProfessional,
} from "@/lib/email";
import { formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "upcoming";
    const date_from = searchParams.get("date_from");
    const date_to = searchParams.get("date_to");
    const service_id = searchParams.get("service_id");
    const search = searchParams.get("search");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
    const offset = Math.max(parseInt(searchParams.get("offset") ?? "0"), 0);

    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Sao_Paulo",
    });

    // If searching by client name, resolve matching client IDs first
    let clientIds: string[] | null = null;
    if (search && search.trim()) {
      const { data: matchingClients } = await supabase
        .from("clients")
        .select("id")
        .ilike("name", `%${search.trim()}%`);
      if (!matchingClients || matchingClients.length === 0) {
        return NextResponse.json({ appointments: [], total: 0 });
      }
      clientIds = matchingClients.map((c: { id: string }) => c.id);
    }

    let query = supabase
      .from("appointments")
      .select(
        "id, date, start_time, end_time, status, notes, cancelled_at, cancellation_reason, created_at, service_id, client_id, services(id, name, price_cents, duration_minutes), clients(id, name, email, phone)",
        { count: "exact" }
      )
      .eq("professional_id", user.id);

    // Status filter
    if (status === "upcoming") {
      query = query.eq("status", "confirmed").gte("date", today);
    } else if (status === "confirmed") {
      query = query.eq("status", "confirmed");
    } else if (status === "completed") {
      query = query.eq("status", "completed");
    } else if (status === "cancelled") {
      query = query.eq("status", "cancelled");
    }
    // status === "all" → no status filter

    // Date range
    if (date_from) query = query.gte("date", date_from);
    if (date_to) query = query.lte("date", date_to);

    // Service filter
    if (service_id) query = query.eq("service_id", service_id);

    // Client search
    if (clientIds) query = query.in("client_id", clientIds);

    // Order: upcoming ascending, everything else descending
    if (status === "upcoming") {
      query = query
        .order("date", { ascending: true })
        .order("start_time", { ascending: true });
    } else {
      query = query
        .order("date", { ascending: false })
        .order("start_time", { ascending: false });
    }

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ appointments: data ?? [], total: count ?? 0 });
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
        .select("slot_interval_minutes, email, name, business_name, slug, address")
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

    // Fire-and-forget emails — do not block the response
    (async () => {
      try {
        const [startHour, startMin] = start_time.split(":").map(Number);
        const [endHour, endMin] = end_time.split(":").map(Number);
        const startDate = new Date(year, month - 1, day, startHour, startMin);
        const endDate = new Date(year, month - 1, day, endHour, endMin);
        const formattedDate = formatDate(date);

        await Promise.all([
          sendAppointmentConfirmationToClient({
            clientEmail: client_email,
            clientName: client_name,
            serviceName: service.name,
            date: formattedDate,
            time: `${start_time.slice(0, 5)} – ${end_time.slice(0, 5)}`,
            durationMinutes: service.duration_minutes,
            priceCents: service.price_cents,
            professionalName: professional.name,
            businessName: professional.business_name,
            appointmentId: appointment.id,
            startDate,
            endDate,
            professionalSlug: professional.slug,
            location: professional.address ?? undefined,
          }),
          sendAppointmentNotificationToProfessional({
            professionalEmail: professional.email,
            clientName: client_name,
            clientEmail: client_email,
            clientPhone: client_phone ?? null,
            serviceName: service.name,
            date: formattedDate,
            time: start_time.slice(0, 5),
          }),
        ]);
      } catch (emailError) {
        console.error("[email] Falha ao enviar e-mails:", emailError);
      }
    })();

    return NextResponse.json({ appointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
