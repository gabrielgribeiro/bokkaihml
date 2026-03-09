import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendReviewRequestToClient } from "@/lib/email";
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

    // Read optional client_rating from body
    let clientRating: number | null = null;
    try {
      const body = await request.json();
      const r = body?.client_rating;
      if (typeof r === "number" && r >= 1 && r <= 5) clientRating = r;
    } catch {
      // No body or invalid JSON — treat as no rating
    }

    const { data: appointment, error: fetchError } = await supabase
      .from("appointments")
      .select(
        "id, status, date, start_time, service_id, client_id, services!service_id(name), clients!client_id(name, email), professionals!professional_id(name, business_name)"
      )
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .single();

    if (fetchError || !appointment) {
      console.error("[complete] fetchError:", fetchError?.message, "| appointment:", appointment);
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

    const updateData: Record<string, unknown> = { status: "completed" };
    if (clientRating !== null) updateData.client_rating = clientRating;

    const { data: updated, error: updateError } = await supabase
      .from("appointments")
      .update(updateData)
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .select()
      .single();

    if (updateError) {
      console.error("[complete] updateError:", updateError.message);
      return NextResponse.json(
        { error: "Erro interno do servidor." },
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

