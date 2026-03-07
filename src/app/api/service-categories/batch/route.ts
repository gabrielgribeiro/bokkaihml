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

    const { categories } = await request.json();

    if (!Array.isArray(categories) || categories.length === 0) {
      return NextResponse.json(
        { error: "Lista de categorias é obrigatória." },
        { status: 400 }
      );
    }

    const rows = categories.map((cat: { name: string; slug: string }, index: number) => ({
      professional_id: user.id,
      name: cat.name.trim(),
      slug: cat.slug.trim().toLowerCase(),
      sort_order: index,
    }));

    const { error } = await supabase
      .from("service_categories")
      .insert(rows);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
