import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("blocked_dates")
      .select("*")
      .eq("professional_id", user.id)
      .order("date", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ blockedDates: data ?? [] });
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
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const body = await request.json();

    // Accept either a single entry or an array of entries
    const entries: { date: string; reason?: string; start_time?: string | null; end_time?: string | null }[] =
      Array.isArray(body) ? body : [body];

    if (entries.length === 0) {
      return NextResponse.json({ error: "Nenhuma data informada." }, { status: 400 });
    }

    // Validate each entry
    for (const entry of entries) {
      if (!entry.date || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
        return NextResponse.json({ error: "Data inválida: " + (entry.date ?? "vazia") }, { status: 400 });
      }
      // If one time is set, both must be set
      if (
        (entry.start_time && !entry.end_time) ||
        (!entry.start_time && entry.end_time)
      ) {
        return NextResponse.json(
          { error: "Informe tanto o horário de início quanto o de fim para bloqueio parcial." },
          { status: 400 }
        );
      }
    }

    const rows = entries.map((e) => ({
      professional_id: user.id,
      date: e.date,
      reason: e.reason ?? null,
      start_time: e.start_time ?? null,
      end_time: e.end_time ?? null,
    }));

    const { data, error } = await supabase
      .from("blocked_dates")
      .insert(rows)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { blockedDates: data },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
