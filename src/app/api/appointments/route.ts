import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { calculateSlots } from "@/lib/slots";
import { sendAppointmentNotificationToProfessional } from "@/lib/email";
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
        "id, professional_id, store_id, date, start_time, end_time, status, notes, service_mode, client_address, cancelled_at, cancellation_reason, created_at, service_id, client_id, services(id, name, price_cents, duration_minutes), clients(id, name, email, phone), professionals!professional_id(id, name)",
        { count: "exact" }
      )
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`);

    // Status filter
    if (status === "pending") {
      query = query.eq("status", "pending");
    } else if (status === "upcoming") {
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
      console.error("[appointments GET] error:", error.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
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
    const adminClient = createAdminClient();

    const {
      professional_id,
      store_professional_id,
      assigned_professional_id,
      service_id,
      date,
      start_time,
      client_name,
      client_email,
      client_phone,
      notes,
      service_mode,
      client_address,
    } = await request.json();

    // store_professional_id = the store owner; assigned_professional_id = who performs the service
    // Support legacy field: if store_professional_id not provided, fall back to professional_id
    const storeId: string = store_professional_id ?? professional_id;
    const assignedId: string = assigned_professional_id ?? professional_id;

    if (
      !storeId ||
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

    const [{ data: service }, { data: professional }, { data: assignedProfessional }] = await Promise.all([
      supabase
        .from("services")
        .select("*")
        .eq("id", service_id)
        .eq("professional_id", storeId)
        .eq("active", true)
        .single(),
      supabase
        .from("professionals")
        .select("slot_interval_minutes, email, name, business_name, slug, address")
        .eq("id", storeId)
        .single(),
      assignedId !== storeId
        ? supabase
            .from("professionals")
            .select("slot_interval_minutes")
            .eq("id", assignedId)
            .single()
        : Promise.resolve({ data: null, error: null }),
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

    const slotIntervalMinutes =
      (assignedProfessional?.slot_interval_minutes ?? professional?.slot_interval_minutes) ?? 30;

    const [
      { data: availability },
      { data: appointments },
      { data: blockedDates },
    ] = await Promise.all([
      supabase
        .from("availability")
        .select("*")
        .eq("professional_id", assignedId)
        .eq("day_of_week", dayOfWeek)
        .maybeSingle(),
      supabase
        .from("appointments")
        .select("start_time, end_time")
        .eq("professional_id", assignedId)
        .eq("date", date)
        .neq("status", "cancelled"),
      supabase
        .from("blocked_dates")
        .select("date")
        .eq("professional_id", assignedId),
    ]);

    const availableSlots = calculateSlots({
      date,
      serviceDurationMinutes: service.duration_minutes,
      availability: availability ?? null,
      slotIntervalMinutes,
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

    // Lookup client by email; insert only if not found (never overwrite existing data)
    const { data: existingClient, error: lookupError } = await adminClient
      .from("clients")
      .select()
      .eq("email", client_email)
      .maybeSingle();

    if (lookupError) {
      console.error("[appointments] clientLookupError:", lookupError);
      return NextResponse.json(
        { error: "Erro ao registrar cliente." },
        { status: 500 }
      );
    }

    let client;
    if (existingClient) {
      // Only fill in fields that are currently null — never overwrite existing name/phone
      const updates: Record<string, string | null> = {};
      if (!existingClient.name && client_name) updates.name = client_name;
      if (!existingClient.phone && client_phone) updates.phone = client_phone;
      if (Object.keys(updates).length > 0) {
        await adminClient.from("clients").update(updates).eq("id", existingClient.id);
      }
      client = existingClient;
    } else {
      const { data: newClient, error: insertError } = await adminClient
        .from("clients")
        .insert({ email: client_email, name: client_name, phone: client_phone ?? null })
        .select()
        .single();
      if (insertError || !newClient) {
        console.error("[appointments] clientInsertError:", insertError);
        return NextResponse.json(
          { error: "Erro ao registrar cliente." },
          { status: 500 }
        );
      }
      client = newClient;
    }

    // Create appointment
    const { data: appointment, error: apptError } = await adminClient
      .from("appointments")
      .insert({
        professional_id: assignedId,
        store_id: storeId,
        service_id,
        client_id: client.id,
        date,
        start_time,
        end_time,
        status: "pending",
        notes: notes ?? null,
        service_mode: service_mode || "presencial",
        client_address: client_address || null,
      })
      .select()
      .single();

    if (apptError) {
      console.error("[appointments] apptError:", apptError);
      return NextResponse.json({ error: apptError.message }, { status: 500 });
    }

    // Fire-and-forget: notify professional about new pending appointment
    sendAppointmentNotificationToProfessional({
      professionalEmail: professional.email,
      clientName: client_name,
      clientEmail: client_email,
      clientPhone: client_phone ?? null,
      serviceName: service.name,
      date: formatDate(date),
      time: start_time.slice(0, 5),
    }).catch((err) => {
      console.error("[email] Falha ao enviar notificação:", err);
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    console.error("[appointments POST] unexpected error:", err);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
