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
      console.error("[teams GET] memberError:", memberError.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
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
      console.error("[teams GET] membersError:", membersError.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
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

    // Auto-generate team name and slug from the professional's own data
    const { data: professional } = await supabase
      .from("professionals")
      .select("name, business_name, slug")
      .eq("id", user.id)
      .single();

    const baseName = professional?.business_name ?? professional?.name ?? "Loja";
    const baseSlug = professional?.slug ?? user.id.substring(0, 8);

    let bodyName: string | undefined;
    try {
      const body = await request.json();
      if (typeof body?.name === "string" && body.name.trim()) {
        bodyName = body.name.trim();
      }
    } catch { /* no body */ }

    const name = bodyName ?? `${baseName} Equipe`;
    const slug = `${baseSlug}-equipe-${Date.now()}`;

    // Create team
    const { data: team, error: teamError } = await supabase
      .from("teams")
      .insert({ name, slug, owner_id: user.id })
      .select()
      .single();

    if (teamError) {
      console.error("[teams POST] teamError:", teamError.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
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
      console.error("[teams POST] memberError:", memberError.message);
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
    }

    return NextResponse.json({ team }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
