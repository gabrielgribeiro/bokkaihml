import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// POST /api/reviews/[id]/reply — profissional responde avaliação
export async function POST(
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
    const { reply } = await request.json();

    if (!reply || typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json(
        { error: "Resposta não pode ser vazia." },
        { status: 400 }
      );
    }

    // Verify review belongs to this professional
    const { data: review, error: fetchError } = await supabase
      .from("reviews")
      .select("id, professional_id")
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !review) {
      return NextResponse.json(
        { error: "Avaliação não encontrada." },
        { status: 404 }
      );
    }

    if (review.professional_id !== user.id) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
    }

    const { data: updated, error: updateError } = await supabase
      .from("reviews")
      .update({ reply: reply.trim(), replied_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ review: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
