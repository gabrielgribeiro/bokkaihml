import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { sendTeamInviteEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "E-mail é obrigatório." },
        { status: 400 }
      );
    }

    const adminSupabase = createAdminClient();

    // Look up owner team membership
    let myMembership: { team_id: string; role: string } | null = null;
    const { data: existingMembership } = await adminSupabase
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (existingMembership) {
      myMembership = existingMembership;
    } else {
      // Auto-create team for this owner on first invite
      const { data: professional } = await adminSupabase
        .from("professionals")
        .select("name, business_name, slug")
        .eq("id", user.id)
        .single();

      if (!professional) {
        return NextResponse.json(
          { error: "Apenas profissionais podem convidar membros." },
          { status: 403 }
        );
      }

      const baseName = professional.business_name ?? professional.name ?? "Loja";
      const baseSlug = professional.slug ?? user.id.substring(0, 8);
      const teamName = `${baseName} Equipe`;
      const teamSlug = `${baseSlug}-equipe-${Date.now()}`;

      const { data: newTeam, error: teamError } = await adminSupabase
        .from("teams")
        .insert({ name: teamName, slug: teamSlug, owner_id: user.id })
        .select()
        .single();

      if (teamError || !newTeam) {
        return NextResponse.json(
          { error: "Erro ao criar equipe." },
          { status: 500 }
        );
      }

      await adminSupabase.from("team_members").insert({
        team_id: newTeam.id,
        professional_id: user.id,
        role: "owner",
        invited_at: new Date().toISOString(),
        accepted_at: new Date().toISOString(),
      });

      myMembership = { team_id: newTeam.id, role: "owner" };
    }

    // myMembership is guaranteed to be set here (or we returned early)
    if (!myMembership) {
      return NextResponse.json({ error: "Erro ao configurar equipe." }, { status: 500 });
    }

    // Get team name + inviter name for email
    const [{ data: team }, { data: inviter }] = await Promise.all([
      adminSupabase
        .from("teams")
        .select("name")
        .eq("id", myMembership.team_id)
        .single(),
      adminSupabase
        .from("professionals")
        .select("name")
        .eq("id", user.id)
        .single(),
    ]);

    // Check if email already has a pending invite
    const { data: existingByEmail } = await adminSupabase
      .from("team_members")
      .select("id")
      .eq("team_id", myMembership.team_id)
      .eq("invite_email", email)
      .maybeSingle();

    if (existingByEmail) {
      return NextResponse.json(
        { error: "Este e-mail já tem um convite pendente." },
        { status: 409 }
      );
    }

    // Check if professional already exists with this email
    const { data: professional } = await adminSupabase
      .from("professionals")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (professional) {
      // Check if already a team member
      const { data: existingMember } = await adminSupabase
        .from("team_members")
        .select("id")
        .eq("team_id", myMembership.team_id)
        .eq("professional_id", professional.id)
        .maybeSingle();

      if (existingMember) {
        return NextResponse.json(
          { error: "Este profissional já faz parte da equipe." },
          { status: 409 }
        );
      }
    }

    // Generate secure invite token
    const inviteToken = randomBytes(32).toString("hex");

    // Insert pending member with invite token
    // professional_id is NULL until the user accepts the invite
    const { data: member, error } = await adminSupabase
      .from("team_members")
      .insert({
        team_id: myMembership.team_id,
        professional_id: professional?.id ?? null,
        role: "member",
        invited_at: new Date().toISOString(),
        accepted_at: null,
        invite_token: inviteToken,
        invite_email: email,
      })
      .select()
      .single();

    if (error) {
      console.error("[invite] insertError:", error);
      return NextResponse.json({ error: "Erro ao criar convite." }, { status: 500 });
    }

    // Fire-and-forget: send invite email (invite row is already created; don't fail on email error)
    sendTeamInviteEmail({
      email,
      teamName: team?.name ?? "Equipe",
      inviterName: inviter?.name ?? "Um profissional",
      inviteToken,
    }).catch((err) => {
      console.error("[email] Falha ao enviar convite:", err);
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
