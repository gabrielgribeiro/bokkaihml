import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Check if user is part of any team
    const { data: membership } = await supabase
      .from("team_members")
      .select("role, accepted_at, teams(id, name, owner_id)")
      .eq("professional_id", user.id)
      .not("accepted_at", "is", null)
      .limit(1)
      .maybeSingle();

    if (!membership) {
      // Not in any team — they are an independent professional (full access)
      return NextResponse.json({ role: null, teamName: null });
    }

    const team = Array.isArray(membership.teams)
      ? membership.teams[0]
      : membership.teams;

    return NextResponse.json({
      role: membership.role as string,
      teamName: (team as { name: string } | null)?.name ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
