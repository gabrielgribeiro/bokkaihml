import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { name, duration_minutes, price_cents, sort_order } =
      await request.json();

    if (!name || duration_minutes == null) {
      return NextResponse.json(
        { error: "Nome e duração do serviço são obrigatórios." },
        { status: 400 }
      );
    }

    if (duration_minutes <= 0) {
      return NextResponse.json(
        { error: "A duração deve ser maior que zero." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("services")
      .insert({
        professional_id: user.id,
        name,
        duration_minutes,
        price_cents: price_cents ?? 0,
        active: true,
        sort_order: sort_order ?? 0,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ service: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
