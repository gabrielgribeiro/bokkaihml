import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendAppointmentCancelledToClient } from "@/lib/email";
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
    const reason: string | undefined = body.reason;

    const { data: appointment, error: fetchError } = await supabase
      .from("appointments")
      .select(
        "id, status, date, start_time, end_time, service_id, client_id, services!service_id(name), clients!client_id(name, email), professionals!professional_id(name, business_name, slug, email)"
      )
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .single();

    if (fetchError || !appointment) {
      console.error("[cancel] fetchError:", fetchError?.message, "| appointment:", appointment);
      return NextResponse.json(
        { error: "Agendamento não encontrado." },
        { status: 404 }
      );
    }

    if (appointment.status !== "confirmed" && appointment.status !== "pending") {
      return NextResponse.json(
        {
          error:
            "Apenas agendamentos pendentes ou confirmados podem ser cancelados.",
        },
        { status: 400 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("appointments")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancellation_reason: reason ?? null,
      })
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .select()
      .single();

    if (updateError) {
      console.error("[cancel] updateError:", updateError.message);
      return NextResponse.json(
        { error: "Erro interno do servidor." },
        { status: 500 }
      );
    }

    // Fire-and-forget cancellation email
    (async () => {
      try {
        const service = Array.isArray(appointment.services)
          ? appointment.services[0]
          : appointment.services;
        const client = Array.isArray(appointment.clients)
          ? appointment.clients[0]
          : appointment.clients;
        const professional = Array.isArray(appointment.professionals)
          ? appointment.professionals[0]
          : appointment.professionals;

        if (client && service && professional) {
          await sendAppointmentCancelledToClient({
            clientEmail: client.email,
            clientName: client.name,
            serviceName: service.name,
            date: formatDate(appointment.date),
            time: appointment.start_time.slice(0, 5),
            cancellationReason: reason ?? null,
            businessName: professional.business_name,
            professionalSlug: professional.slug,
          });
        }
      } catch (emailError) {
        console.error("[email] Falha ao enviar e-mail de cancelamento:", emailError);
      }
    })();

    return NextResponse.json({ appointment: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
