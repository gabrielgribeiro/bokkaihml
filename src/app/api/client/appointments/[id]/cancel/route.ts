import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendCancellationNotificationToProfessional } from "@/lib/email";
import { formatDate } from "@/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Get client record
    const { data: client } = await supabase
      .from("clients")
      .select("id, name, email")
      .eq("auth_id", user.id)
      .maybeSingle();

    if (!client) {
      return NextResponse.json(
        { error: "Perfil de cliente não encontrado." },
        { status: 404 }
      );
    }

    // Get appointment
    const { data: appointment, error: apptError } = await supabase
      .from("appointments")
      .select(
        "id, date, start_time, status, client_id, professional_id, services(name), professionals(name, email, business_name, slug, cancellation_policy_minutes)"
      )
      .eq("id", id)
      .eq("client_id", client.id)
      .maybeSingle();

    if (apptError || !appointment) {
      return NextResponse.json(
        { error: "Agendamento não encontrado." },
        { status: 404 }
      );
    }

    if (appointment.status !== "confirmed") {
      return NextResponse.json(
        { error: "Este agendamento não pode ser cancelado." },
        { status: 400 }
      );
    }

    // Check cancellation policy
    const professional = Array.isArray(appointment.professionals)
      ? appointment.professionals[0]
      : appointment.professionals;
    const policyMinutes = professional?.cancellation_policy_minutes ?? 0;

    if (policyMinutes > 0) {
      const [year, month, day] = appointment.date.split("-").map(Number);
      const [hour, minute] = appointment.start_time.split(":").map(Number);
      const appointmentTime = new Date(year, month - 1, day, hour, minute);
      const now = new Date();
      const diffMs = appointmentTime.getTime() - now.getTime();
      const diffMinutes = diffMs / (1000 * 60);

      if (diffMinutes < policyMinutes) {
        const hoursOrMinutes =
          policyMinutes >= 60
            ? `${Math.floor(policyMinutes / 60)}h`
            : `${policyMinutes} minutos`;
        return NextResponse.json(
          {
            error: `Cancelamento não permitido. O cancelamento deve ser feito com pelo menos ${hoursOrMinutes} de antecedência.`,
          },
          { status: 400 }
        );
      }
    }

    // Cancel the appointment
    const { error: cancelError } = await supabase
      .from("appointments")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancellation_reason: "Cancelado pelo cliente",
      })
      .eq("id", id);

    if (cancelError) {
      return NextResponse.json(
        { error: cancelError.message },
        { status: 500 }
      );
    }

    // Fire-and-forget cancellation notification to professional
    (async () => {
      try {
        const service = Array.isArray(appointment.services)
          ? appointment.services[0]
          : appointment.services;

        if (professional && service) {
          await sendCancellationNotificationToProfessional({
            professionalEmail: professional.email,
            professionalName: professional.name,
            clientName: client.name,
            serviceName: service.name,
            date: formatDate(appointment.date),
            time: appointment.start_time.slice(0, 5),
            cancellationReason: "Cancelado pelo cliente",
            businessName: professional.business_name,
            professionalSlug: professional.slug,
          });
        }
      } catch (emailError) {
        console.error(
          "[email] Falha ao enviar notificação de cancelamento ao profissional:",
          emailError
        );
      }
    })();

    return NextResponse.json({ message: "Agendamento cancelado com sucesso." });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
