import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { calculateSlots } from "@/lib/slots";
import { sendAppointmentRescheduledToClient } from "@/lib/email";
import { formatDate } from "@/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const newDate: string | undefined = body.date;
    const newStartTime: string | undefined = body.start_time;

    if (!newDate || !newStartTime) {
      return NextResponse.json(
        { error: "Data e horário são obrigatórios." },
        { status: 400 }
      );
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
      return NextResponse.json(
        { error: "Formato de data inválido." },
        { status: 400 }
      );
    }

    // Validate time format
    if (!/^\d{2}:\d{2}$/.test(newStartTime)) {
      return NextResponse.json(
        { error: "Formato de horário inválido." },
        { status: 400 }
      );
    }

    // Fetch appointment with related data
    const { data: appointment, error: fetchError } = await supabase
      .from("appointments")
      .select(
        "id, status, date, start_time, end_time, service_id, client_id, professional_id, services!service_id(id, name, duration_minutes, price_cents), clients!client_id(id, name, email, phone), professionals!professional_id(id, name, business_name, slug, email, address, slot_interval_minutes)"
      )
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .single();

    if (fetchError || !appointment) {
      console.error("[reschedule] fetchError:", fetchError?.message, "| appointment:", appointment);
      return NextResponse.json(
        { error: "Agendamento não encontrado." },
        { status: 404 }
      );
    }

    if (appointment.status !== "pending") {
      return NextResponse.json(
        { error: "Apenas agendamentos pendentes podem ser reagendados." },
        { status: 400 }
      );
    }

    const service = Array.isArray(appointment.services)
      ? appointment.services[0]
      : appointment.services;
    const client = Array.isArray(appointment.clients)
      ? appointment.clients[0]
      : appointment.clients;
    const professional = Array.isArray(appointment.professionals)
      ? appointment.professionals[0]
      : appointment.professionals;

    if (!service || !professional) {
      return NextResponse.json(
        { error: "Dados do serviço ou profissional não encontrados." },
        { status: 500 }
      );
    }

    // Calculate end time from start_time + duration
    const [startH, startM] = newStartTime.split(":").map(Number);
    const totalMinutes = startH * 60 + startM + service.duration_minutes;
    const endH = Math.floor(totalMinutes / 60);
    const endM = totalMinutes % 60;
    const newEndTime = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;

    // Validate the slot is available
    const [year, month, day] = newDate.split("-").map(Number);
    const dayOfWeek = new Date(year, month - 1, day).getDay();

    const [
      { data: availability },
      { data: existingAppts },
      { data: blockedDates },
    ] = await Promise.all([
      supabase
        .from("availability")
        .select("*")
        .eq("professional_id", appointment.professional_id)
        .eq("day_of_week", dayOfWeek)
        .maybeSingle(),
      supabase
        .from("appointments")
        .select("start_time, end_time")
        .eq("professional_id", appointment.professional_id)
        .eq("date", newDate)
        .neq("status", "cancelled")
        .neq("id", id), // exclude current appointment
      supabase
        .from("blocked_dates")
        .select("date, start_time, end_time")
        .eq("professional_id", appointment.professional_id),
    ]);

    const slots = calculateSlots({
      availability,
      existingAppointments: existingAppts ?? [],
      blockedDates: (blockedDates ?? []).map((b: { date: string; start_time: string | null; end_time: string | null }) => ({
        date: b.date,
        start_time: b.start_time,
        end_time: b.end_time,
      })),
      date: newDate,
      serviceDurationMinutes: service.duration_minutes,
      slotIntervalMinutes: professional.slot_interval_minutes ?? 30,
    });

    const isValidSlot = slots.some(
      (s: { time: string }) => s.time === newStartTime
    );

    if (!isValidSlot) {
      return NextResponse.json(
        { error: "Horário indisponível para a data selecionada." },
        { status: 400 }
      );
    }

    // Save old values for email
    const oldDate = appointment.date;
    const oldStartTime = appointment.start_time;

    // Update appointment
    const { data: updated, error: updateError } = await supabase
      .from("appointments")
      .update({
        date: newDate,
        start_time: newStartTime,
        end_time: newEndTime,
        status: "confirmed",
      })
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .select()
      .single();

    if (updateError) {
      console.error("[reschedule] updateError:", updateError.message);
      return NextResponse.json(
        { error: "Erro interno do servidor." },
        { status: 500 }
      );
    }

    // Fire-and-forget: send reschedule email
    if (client?.email && professional) {
      sendAppointmentRescheduledToClient({
        clientEmail: client.email,
        clientName: client.name,
        serviceName: service.name,
        oldDate: formatDate(oldDate),
        oldTime: oldStartTime.slice(0, 5),
        newDate: formatDate(newDate),
        newTime: newStartTime,
        businessName: professional.business_name,
      }).catch((err) => {
        console.error("[email] Falha ao enviar e-mail de reagendamento:", err);
      });
    }

    return NextResponse.json({ appointment: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
