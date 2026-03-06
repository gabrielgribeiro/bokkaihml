import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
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

    // Verify that the invite belongs to the current user
    const { data: member, error: fetchError } = await supabase
      .from("team_members")
      .select("id, accepted_at, professional_id")
      .eq("id", id)
      .eq("professional_id", user.id)
      .maybeSingle();

    if (fetchError || !member) {
      return NextResponse.json(
        { error: "Convite não encontrado." },
        { status: 404 }
      );
    }

    if (member.accepted_at) {
      return NextResponse.json(
        { error: "Convite já foi aceito." },
        { status: 400 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("team_members")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ member: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
