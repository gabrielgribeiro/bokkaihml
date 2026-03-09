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
      .from("services")
      .select("*")
      .eq("professional_id", user.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      console.error("[services GET] error:", error.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
    }

    return NextResponse.json({ services: data });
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

    const { name, duration_minutes, price_cents, sort_order, image_url, photos, description, category, show_price } =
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
        image_url: image_url || null,
        photos: photos || null,
        description: description || null,
        category: category || "geral",
        show_price: show_price !== false,
      })
      .select()
      .single();

    if (error) {
      console.error("[services POST] error:", error.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
    }

    return NextResponse.json({ service: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
