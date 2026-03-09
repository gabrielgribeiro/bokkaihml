import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "E-mail e senha são obrigatórios." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (
        error.message.includes("Invalid login credentials") ||
        error.message.includes("invalid_credentials")
      ) {
        return NextResponse.json(
          { error: "E-mail ou senha incorretos. Verifique e tente novamente." },
          { status: 401 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    // Check if this user is a professional (not a client)
    const { data: professional } = await supabase
      .from("professionals")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (professional) {
      // Sign out and return error
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "Esta conta pertence a um profissional. Use o login de profissional.",
        },
        { status: 403 }
      );
    }

    // Get or create client record — use admin client to avoid RLS recursion
    // (clients SELECT policies reference appointments which reference clients)
    const admin = createAdminClient();
    const { data: client, error: clientError } = await admin
      .from("clients")
      .select("*")
      .eq("auth_id", data.user.id)
      .maybeSingle();

    if (clientError) {
      return NextResponse.json(
        { error: "Erro ao buscar dados do cliente." },
        { status: 500 }
      );
    }

    return NextResponse.json({ user: data.user, client });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
