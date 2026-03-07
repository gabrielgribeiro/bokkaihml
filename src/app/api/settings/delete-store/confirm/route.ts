import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

// POST: Verify code and delete everything related to the store
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { code } = await request.json();

    if (!code) {
      return NextResponse.json(
        { error: "Código é obrigatório." },
        { status: 400 }
      );
    }

    // Verify code
    const storedCode = user.app_metadata?.delete_store_code;
    const expiresAt = user.app_metadata?.delete_store_expires_at;

    if (!storedCode || !expiresAt) {
      return NextResponse.json(
        { error: "Nenhum código de verificação encontrado. Solicite um novo." },
        { status: 400 }
      );
    }

    if (new Date(expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "Código expirado. Solicite um novo." },
        { status: 400 }
      );
    }

    if (code !== storedCode) {
      return NextResponse.json(
        { error: "Código incorreto." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Get the team
    const { data: membership } = await admin
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (!membership) {
      return NextResponse.json(
        { error: "Apenas o proprietário pode excluir a loja." },
        { status: 403 }
      );
    }

    const teamId = membership.team_id;

    // Get all team members (to delete their auth + professional records)
    const { data: members } = await admin
      .from("team_members")
      .select("professional_id, accepted_at")
      .eq("team_id", teamId);

    const placeholderId = "00000000-0000-0000-0000-000000000000";

    // Delete team (cascades team_members via FK)
    await admin.from("teams").delete().eq("id", teamId);

    // Delete each member's professional record and auth user
    // (professional CASCADE deletes services, availability, appointments, blocked_dates, etc.)
    if (members) {
      for (const member of members) {
        if (member.professional_id === placeholderId) continue;

        // Delete professional (cascades related data)
        await admin
          .from("professionals")
          .delete()
          .eq("id", member.professional_id);

        // Delete auth user
        await admin.auth.admin.deleteUser(member.professional_id);
      }
    }

    // Clear the verification code from metadata (user is about to be deleted anyway,
    // but clean up in case the owner deletion fails)
    await admin.auth.admin.updateUserById(user.id, {
      app_metadata: {
        ...user.app_metadata,
        delete_store_code: null,
        delete_store_expires_at: null,
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
