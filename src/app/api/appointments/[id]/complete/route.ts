import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendReviewRequestToClient } from "@/lib/email";
import { formatDate } from "@/lib/utils";

export async function PATCH(
  _request: NextRequest,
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

    const { data: appointment, error: fetchError } = await supabase
      .from("appointments")
      .select(
        "id, status, date, start_time, service_id, client_id, services(name), clients(name, email), professionals(name, business_name)"
      )
      .eq("id", id)
      .eq("professional_id", user.id)
      .single();

    if (fetchError || !appointment) {
      return NextResponse.json(
        { error: "Agendamento não encontrado." },
        { status: 404 }
      );
    }

    if (appointment.status !== "confirmed") {
      return NextResponse.json(
        {
          error:
            "Apenas agendamentos confirmados podem ser concluídos.",
        },
        { status: 400 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("appointments")
      .update({ status: "completed" })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    // Fire-and-forget: send review request email to client
    const client = (appointment.clients as unknown) as { name: string; email: string } | null;
    const service = (appointment.services as unknown) as { name: string } | null;
    const professional = (appointment.professionals as unknown) as { name: string; business_name: string } | null;

    if (client?.email && service && professional) {
      sendReviewRequestToClient({
        clientEmail: client.email,
        clientName: client.name,
        serviceName: service.name,
        date: formatDate(appointment.date),
        time: appointment.start_time.slice(0, 5),
        professionalName: professional.name,
        businessName: professional.business_name,
        appointmentId: id,
      }).catch(() => {
        // Fire-and-forget: ignore errors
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

