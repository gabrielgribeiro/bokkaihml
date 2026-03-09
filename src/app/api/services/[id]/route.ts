import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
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
    const { name, duration_minutes, price_cents, active, sort_order, image_url, photos, description, category, show_price } =
      await request.json();

    if (!name || duration_minutes == null) {
      return NextResponse.json(
        { error: "Nome e duração do serviço são obrigatórios." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("services")
      .update({
        name,
        duration_minutes,
        price_cents: price_cents ?? 0,
        active: active ?? true,
        sort_order: sort_order ?? 0,
        image_url: image_url ?? null,
        photos: photos ?? null,
        description: description || null,
        category: category || "geral",
        show_price: show_price !== false,
      })
      .eq("id", id)
      .eq("professional_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("[services PUT] error:", error.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { error: "Serviço não encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ service: data });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const { error } = await supabase
      .from("services")
      .delete()
      .eq("id", id)
      .eq("professional_id", user.id);

    if (error) {
      console.error("[services DELETE] error:", error.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
