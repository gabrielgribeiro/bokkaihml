import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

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

    // Verify the current user is owner of their team
    const { data: myMembership } = await supabase
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (!myMembership) {
      return NextResponse.json(
        { error: "Apenas o proprietário pode remover membros." },
        { status: 403 }
      );
    }

    // Get the member to remove
    const { data: memberToRemove } = await supabase
      .from("team_members")
      .select("id, professional_id, role")
      .eq("id", id)
      .eq("team_id", myMembership.team_id)
      .maybeSingle();

    if (!memberToRemove) {
      return NextResponse.json(
        { error: "Membro não encontrado." },
        { status: 404 }
      );
    }

    // Cannot remove the owner
    if (memberToRemove.professional_id === user.id) {
      return NextResponse.json(
        { error: "O proprietário não pode ser removido da equipe." },
        { status: 400 }
      );
    }

    const { error: deleteError } = await supabase
      .from("team_members")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
