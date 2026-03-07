import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendAppointmentReminder } from "@/lib/email";
import { formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  // Protect with API key
  const apiKey = request.headers.get("x-api-key");
  const expectedKey = process.env.CRON_SECRET;

  if (!expectedKey || apiKey !== expectedKey) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const supabase = await createClient();

  // Find confirmed appointments in the next 24 hours that haven't had a reminder sent
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const nowDate = now.toISOString().slice(0, 10);
  const in24hDate = in24h.toISOString().slice(0, 10);

  const { data: appointments, error } = await supabase
    .from("appointments")
    .select(
      "id, date, start_time, clients(name, email), services(name), professionals(name, email, business_name, slug, phone, location)"
    )
    .eq("status", "confirmed")
    .is("reminder_sent_at", null)
    .gte("date", nowDate)
    .lte("date", in24hDate);

  if (error) {
    console.error("[cron/send-reminders] Erro ao buscar agendamentos:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  let errors = 0;

  for (const appointment of appointments ?? []) {
    try {
      const client = Array.isArray(appointment.clients)
        ? appointment.clients[0]
        : appointment.clients;
      const service = Array.isArray(appointment.services)
        ? appointment.services[0]
        : appointment.services;
      const professional = Array.isArray(appointment.professionals)
        ? appointment.professionals[0]
        : appointment.professionals;

      if (!client || !service || !professional) continue;

      // Double-check the time window: the DB query filters by date (day boundaries),
      // so appointments on the boundary dates but outside the 24h window need to be excluded.
      const [year, month, day] = appointment.date.split("-").map(Number);
      const [hour, minute] = appointment.start_time.split(":").map(Number);
      const appointmentTime = new Date(year, month - 1, day, hour, minute);
      const diffMs = appointmentTime.getTime() - now.getTime();

      if (diffMs < 0 || diffMs > 24 * 60 * 60 * 1000) continue;

      await sendAppointmentReminder({
        clientEmail: client.email,
        clientName: client.name,
        serviceName: service.name,
        date: formatDate(appointment.date),
        time: appointment.start_time.slice(0, 5),
        professionalName: professional.name,
        businessName: professional.business_name,
        professionalSlug: professional.slug,
        location: professional.location ?? null,
        professionalPhone: professional.phone ?? null,
      });

      // Mark reminder as sent
      const { error: updateError } = await supabase
        .from("appointments")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("id", appointment.id);

      if (updateError) {
        console.error(
          `[cron/send-reminders] Falha ao marcar lembrete enviado para ${appointment.id}:`,
          updateError
        );
      }

      sent++;
    } catch (err) {
      console.error(
        `[cron/send-reminders] Erro ao enviar lembrete para agendamento ${appointment.id}:`,
        err
      );
      errors++;
    }
  }

  return NextResponse.json({ sent, errors });
}
