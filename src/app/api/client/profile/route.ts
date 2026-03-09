import { createAdminClient } from "@/lib/supabase/admin";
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

    // Use admin client to avoid RLS recursion on clients table
    // (clients SELECT policies reference appointments which reference clients)
    const admin = createAdminClient();
    const { data: client, error } = await admin
      .from("clients")
      .select("*")
      .eq("auth_id", user.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Auto-create client record for OAuth users (e.g. Google) whose callback
    // may have completed auth but missed the INSERT step.
    if (!client) {
      const name =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Cliente";

      const { data: newClient, error: insertError } = await admin
        .from("clients")
        .insert({ auth_id: user.id, name, email: user.email })
        .select()
        .single();

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }

      return NextResponse.json({ client: newClient });
    }

    return NextResponse.json({ client });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { name, phone, avatar_url, gender, birth_date } = await request.json();

    if (name !== undefined && name.trim().length < 2) {
      return NextResponse.json(
        { error: "O nome deve ter pelo menos 2 caracteres." },
        { status: 400 }
      );
    }

    const updates: Record<string, string | null> = {};
    if (name !== undefined) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone ?? null;
    if (avatar_url !== undefined) updates.avatar_url = avatar_url ?? null;
    if (gender !== undefined) updates.gender = gender ?? null;
    if (birth_date !== undefined) updates.birth_date = birth_date ?? null;

    // Use admin client to avoid RLS recursion on clients table
    const admin = createAdminClient();
    const { data: client, error } = await admin
      .from("clients")
      .update(updates)
      .eq("auth_id", user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ client });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
