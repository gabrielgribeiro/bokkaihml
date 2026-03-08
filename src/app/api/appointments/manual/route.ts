import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendAppointmentConfirmationToClient } from "@/lib/email";
import { formatDate } from "@/lib/utils";

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

function formatPhoneVariants(digits: string): string[] {
  const variants = [digits];
  if (digits.length === 11) {
    variants.push(
      `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
    );
    variants.push(
      `(${digits.slice(0, 2)})${digits.slice(2, 7)}-${digits.slice(7)}`
    );
    variants.push(
      `${digits.slice(0, 2)}${digits.slice(2, 7)}-${digits.slice(7)}`
    );
  } else if (digits.length === 10) {
    variants.push(
      `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
    );
    variants.push(
      `(${digits.slice(0, 2)})${digits.slice(2, 6)}-${digits.slice(6)}`
    );
  }
  return variants;
}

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

    // Search for existing client by phone
    const variants = formatPhoneVariants(digits);
    let client = null;
    for (const variant of variants) {
      const { data } = await supabase
        .from("clients")
        .select("id, name, email, phone")
        .eq("phone", variant)
        .maybeSingle();

      if (data) {
        client = data;
        break;
      }
    }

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

    // Insert appointment with status "confirmed"
    const { data: appointment, error: apptError } = await supabase
      .from("appointments")
      .insert({
        professional_id: user.id,
        service_id,
        client_id: client.id,
        date,
        start_time,
        end_time,
        status: "confirmed",
        price_cents: service.price_cents,
      })
      .select()
      .single();

    if (apptError || !appointment) {
      return NextResponse.json(
        { error: apptError?.message ?? "Erro ao criar agendamento." },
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
      // Build UTC dates from the São Paulo local time components
      const spTzDate = new Date(`${date}T${start_time}:00`);
      const spTzOffset = new Date(spTzDate.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })).getTime() - spTzDate.getTime();
      const startDate = new Date(Date.UTC(dateY, dateM - 1, dateD, startH, startMi) - spTzOffset);
      const endDate = new Date(Date.UTC(dateY, dateM - 1, dateD, endH, endMi) - spTzOffset);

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
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
