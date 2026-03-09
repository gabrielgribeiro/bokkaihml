import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendAppointmentConfirmationToClient } from "@/lib/email";
import { formatDate } from "@/lib/utils";
import { normalizePhone, formatPhoneVariants } from "@/lib/phone";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const body = await request.json();
    const { phone, name, email, service_id, date, start_time } = body;

    if (!phone || !service_id || !date || !start_time) {
      return NextResponse.json(
        { error: "Dados obrigatórios não fornecidos." },
        { status: 400 }
      );
    }

    const digits = normalizePhone(phone);
    if (digits.length < 10 || digits.length > 11) {
      return NextResponse.json(
        { error: "Telefone inválido." },
        { status: 400 }
      );
    }

    // Search for existing client by phone using a single query
    const variants = formatPhoneVariants(digits);
    const { data: matchingClients } = await supabase
      .from("clients")
      .select("id, name, email, phone")
      .in("phone", variants)
      .limit(1);

    let client = matchingClients?.[0] ?? null;

    // Create client if not found
    if (!client) {
      if (!email) {
        return NextResponse.json(
          { error: "E-mail é obrigatório para novos clientes." },
          { status: 400 }
        );
      }
      const { data: newClient, error: clientError } = await supabase
        .from("clients")
        .insert({
          id: crypto.randomUUID(),
          name: name ?? "Cliente",
          email,
          phone: digits,
          auth_id: null,
          created_at: new Date().toISOString(),
        })
        .select("id, name, email, phone")
        .single();

      if (clientError || !newClient) {
        return NextResponse.json(
          { error: "Erro ao criar cliente." },
          { status: 500 }
        );
      }
      client = newClient;
    }

    // Validate service belongs to the professional
    const { data: service } = await supabase
      .from("services")
      .select("id, name, price_cents, duration_minutes")
      .eq("id", service_id)
      .eq("professional_id", user.id)
      .eq("active", true)
      .single();

    if (!service) {
      return NextResponse.json(
        { error: "Serviço não encontrado." },
        { status: 404 }
      );
    }

    // Compute end_time
    const [h, m] = start_time.split(":").map(Number);
    const endTotal = h * 60 + m + service.duration_minutes;
    const end_time = `${Math.floor(endTotal / 60).toString().padStart(2, "0")}:${(endTotal % 60).toString().padStart(2, "0")}`;

    // Check for overlapping appointments on the same day for this professional
    const { data: overlaps } = await supabase
      .from("appointments")
      .select("id")
      .eq("professional_id", user.id)
      .eq("date", date)
      .neq("status", "cancelled")
      .lt("start_time", end_time)
      .gt("end_time", start_time);

    if (overlaps && overlaps.length > 0) {
      return NextResponse.json(
        { error: "Já existe um agendamento neste horário." },
        { status: 409 }
      );
    }

    // Resolve store_id: team owner ID (for members), or self (for solo professionals)
    let storeId = user.id;
    const { data: myMembership } = await supabase
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .eq("role", "member")
      .maybeSingle();

    if (myMembership?.team_id) {
      const { data: ownerRow } = await supabase
        .from("team_members")
        .select("professional_id")
        .eq("team_id", myMembership.team_id)
        .eq("role", "owner")
        .maybeSingle();
      if (ownerRow?.professional_id) storeId = ownerRow.professional_id;
    }

    // Insert appointment with status "confirmed"
    const { data: appointment, error: apptError } = await supabase
      .from("appointments")
      .insert({
        professional_id: user.id,
        store_id: storeId,
        service_id,
        client_id: client.id,
        date,
        start_time,
        end_time,
        status: "confirmed",
      })
      .select()
      .single();

    if (apptError || !appointment) {
      console.error("[manual] apptError:", apptError);
      return NextResponse.json(
        { error: "Erro ao criar agendamento." },
        { status: 500 }
      );
    }

    // Send confirmation email to client (fire-and-forget)
    const { data: professional } = await supabase
      .from("professionals")
      .select("name, business_name, slug, address")
      .eq("id", user.id)
      .single();

    if (professional && client.email) {
      const [dateY, dateM, dateD] = date.split("-").map(Number);
      const [startH, startMi] = start_time.split(":").map(Number);
      const [endH, endMi] = end_time.split(":").map(Number);
      const startDate = new Date(dateY, dateM - 1, dateD, startH, startMi);
      const endDate = new Date(dateY, dateM - 1, dateD, endH, endMi);

      sendAppointmentConfirmationToClient({
        clientEmail: client.email,
        clientName: client.name,
        serviceName: service.name,
        date: formatDate(date),
        time: start_time.slice(0, 5),
        durationMinutes: service.duration_minutes,
        priceCents: service.price_cents,
        professionalName: professional.name,
        businessName: professional.business_name,
        appointmentId: appointment.id,
        startDate,
        endDate,
        professionalSlug: professional.slug,
        location: professional.address ?? undefined,
      }).catch((err) => {
        console.error("[email] Falha ao enviar confirmação:", err);
      });
    }

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    console.error("[manual] unexpected error:", err);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
