import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendAppointmentConfirmationToClient } from "@/lib/email";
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
        "id, status, date, start_time, end_time, service_id, client_id, services!service_id(id, name, price_cents, duration_minutes, show_price), clients!client_id(id, name, email, phone), professionals!professional_id(id, name, business_name, slug, email, address)"
      )
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .single();

    if (fetchError || !appointment) {
      console.error("[confirm] fetchError:", fetchError?.message, "| appointment:", appointment);
      return NextResponse.json(
        { error: "Agendamento não encontrado." },
        { status: 404 }
      );
    }

    if (appointment.status !== "pending") {
      return NextResponse.json(
        { error: "Apenas agendamentos pendentes podem ser confirmados." },
        { status: 400 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("appointments")
      .update({ status: "confirmed" })
      .eq("id", id)
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .select()
      .single();

    if (updateError) {
      console.error("[confirm] updateError:", updateError.message);
      return NextResponse.json(
        { error: "Erro interno do servidor." },
        { status: 500 }
      );
    }

    // Fire-and-forget: send confirmation email to client
    const client = Array.isArray(appointment.clients)
      ? appointment.clients[0]
      : appointment.clients;
    const service = Array.isArray(appointment.services)
      ? appointment.services[0]
      : appointment.services;
    const professional = Array.isArray(appointment.professionals)
      ? appointment.professionals[0]
      : appointment.professionals;

    if (client?.email && service && professional) {
      const [startHour, startMin] = appointment.start_time.split(":").map(Number);
      const [endHour, endMin] = appointment.end_time.split(":").map(Number);
      const [year, month, day] = appointment.date.split("-").map(Number);
      const startDate = new Date(year, month - 1, day, startHour, startMin);
      const endDate = new Date(year, month - 1, day, endHour, endMin);

      sendAppointmentConfirmationToClient({
        clientEmail: client.email,
        clientName: client.name,
        serviceName: service.name,
        date: formatDate(appointment.date),
        time: `${appointment.start_time.slice(0, 5)} – ${appointment.end_time.slice(0, 5)}`,
        durationMinutes: service.duration_minutes,
        priceCents: service.price_cents,
        showPrice: (service as { show_price?: boolean }).show_price !== false,
        professionalName: professional.name,
        businessName: professional.business_name,
        appointmentId: id,
        startDate,
        endDate,
        professionalSlug: professional.slug,
        location: professional.address ?? undefined,
      }).catch((err) => {
        console.error("[email] Falha ao enviar confirmação ao cliente:", err);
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
