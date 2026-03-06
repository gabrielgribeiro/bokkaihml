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

    const { email, role = "member" } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "E-mail é obrigatório." },
        { status: 400 }
      );
    }

    if (!["admin", "member"].includes(role)) {
      return NextResponse.json(
        { error: "Role inválido. Use 'admin' ou 'member'." },
        { status: 400 }
      );
    }

    // Check that the current user is owner/admin of a team
    const { data: myMembership } = await supabase
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .in("role", ["owner", "admin"])
      .maybeSingle();

    if (!myMembership) {
      return NextResponse.json(
        { error: "Você não tem permissão para convidar membros." },
        { status: 403 }
      );
    }

    // Find the professional by email
    const { data: professional } = await supabase
      .from("professionals")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (!professional) {
      return NextResponse.json(
        { error: "Profissional não encontrado com este e-mail." },
        { status: 404 }
      );
    }

    // Check if already a member
    const { data: existing } = await supabase
      .from("team_members")
      .select("id")
      .eq("team_id", myMembership.team_id)
      .eq("professional_id", professional.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Este profissional já faz parte da equipe." },
        { status: 409 }
      );
    }

    const { data: member, error } = await supabase
      .from("team_members")
      .insert({
        team_id: myMembership.team_id,
        professional_id: professional.id,
        role,
        invited_at: new Date().toISOString(),
        accepted_at: null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ member }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
