import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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

    const admin = createAdminClient();

    // Get the member to remove (include invite_email for pending invites)
    const { data: memberToRemove } = await admin
      .from("team_members")
      .select("id, professional_id, role, accepted_at, invite_email")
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

    // Remove from team_members first
    const { error: deleteError } = await admin
      .from("team_members")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    // If the member had accepted (has a real account), delete their professional + auth
    if (memberToRemove.accepted_at && memberToRemove.professional_id) {
      // Delete professional record (cascades to services, availability, etc.)
      await admin
        .from("professionals")
        .delete()
        .eq("id", memberToRemove.professional_id);

      // Delete auth user
      await admin.auth.admin.deleteUser(memberToRemove.professional_id);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
