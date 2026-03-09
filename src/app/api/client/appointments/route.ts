import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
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
      .select("id")
      .eq("auth_id", user.id)
      .maybeSingle();

    if (!client) {
      return NextResponse.json(
        { error: "Perfil de cliente não encontrado." },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "upcoming";
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
    const offset = Math.max(parseInt(searchParams.get("offset") ?? "0"), 0);

    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Sao_Paulo",
    });

    let query = supabase
      .from("appointments")
      .select(
        "id, date, start_time, end_time, status, notes, cancelled_at, cancellation_reason, created_at, service_id, professional_id, store_id, services(id, name, price_cents, duration_minutes), store:professionals!store_id(id, name, business_name, slug, phone, address)",
        { count: "exact" }
      )
      .eq("client_id", client.id);

    if (status === "upcoming") {
      query = query.eq("status", "confirmed").gte("date", today);
    } else if (status === "completed") {
      query = query.eq("status", "completed");
    } else if (status === "cancelled") {
      query = query.eq("status", "cancelled");
    } else if (status === "past") {
      query = query.or("status.eq.completed,status.eq.cancelled");
    }
    // status === "all" → no status filter

    if (status === "upcoming") {
      query = query
        .order("date", { ascending: true })
        .order("start_time", { ascending: true });
    } else {
      query = query
        .order("date", { ascending: false })
        .order("start_time", { ascending: false });
    }

    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ appointments: data ?? [], total: count ?? 0 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
