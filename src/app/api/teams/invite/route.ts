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

    // Only owner can invite (single admin per store)
    const { data: myMembership } = await supabase
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (!myMembership) {
      return NextResponse.json(
        { error: "Apenas o proprietário pode convidar membros." },
        { status: 403 }
      );
    }

    const adminSupabase = createAdminClient();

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
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Send invite email
    await sendTeamInviteEmail({
      email,
      teamName: team?.name ?? "Equipe",
      inviterName: inviter?.name ?? "Um profissional",
      inviteToken,
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
