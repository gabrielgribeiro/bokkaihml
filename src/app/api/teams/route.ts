import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Find teams where the professional is owner or member
    const { data: memberRows, error: memberError } = await supabase
      .from("team_members")
      .select("team_id")
      .eq("professional_id", user.id);

    if (memberError) {
      return NextResponse.json({ error: memberError.message }, { status: 500 });
    }

    if (!memberRows || memberRows.length === 0) {
      return NextResponse.json({ team: null, members: [] });
    }

    const teamId = memberRows[0].team_id;

    const { data: team, error: teamError } = await supabase
      .from("teams")
      .select("*")
      .eq("id", teamId)
      .single();

    if (teamError || !team) {
      return NextResponse.json({ team: null, members: [] });
    }

    // Fetch all members with their professional info
    const { data: members, error: membersError } = await supabase
      .from("team_members")
      .select(
        "id, team_id, professional_id, role, invited_at, accepted_at, professionals(id, name, email, business_name, slug)"
      )
      .eq("team_id", teamId)
      .order("invited_at", { ascending: true });

    if (membersError) {
      return NextResponse.json({ error: membersError.message }, { status: 500 });
    }

    return NextResponse.json({ team, members: members ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { name, slug } = await request.json();

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Nome e slug são obrigatórios." },
        { status: 400 }
      );
    }

    const slugPattern = /^[a-z0-9-]+$/;
    if (!slugPattern.test(slug)) {
      return NextResponse.json(
        { error: "Slug inválido. Use apenas letras minúsculas, números e hífen." },
        { status: 400 }
      );
    }

    // Check if professional already has a team
    const { data: existing } = await supabase
      .from("team_members")
      .select("id")
      .eq("professional_id", user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Você já pertence a uma equipe." },
        { status: 400 }
      );
    }

    // Create team
    const { data: team, error: teamError } = await supabase
      .from("teams")
      .insert({ name, slug, owner_id: user.id })
      .select()
      .single();

    if (teamError) {
      if (teamError.code === "23505") {
        return NextResponse.json(
          { error: "Este slug já está em uso." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: teamError.message }, { status: 500 });
    }

    // Add owner as member
    const { error: memberError } = await supabase.from("team_members").insert({
      team_id: team.id,
      professional_id: user.id,
      role: "owner",
      invited_at: new Date().toISOString(),
      accepted_at: new Date().toISOString(),
    });

    if (memberError) {
      return NextResponse.json({ error: memberError.message }, { status: 500 });
    }

    return NextResponse.json({ team }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
