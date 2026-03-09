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

    // Check if this user is a professional
    const { data: professional } = await supabase
      .from("professionals")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!professional) {
      // Not a professional — sign out and check if they are a client
      await supabase.auth.signOut();

      const { data: client } = await supabase
        .from("clients")
        .select("id")
        .eq("auth_id", data.user.id)
        .maybeSingle();

      if (client) {
        return NextResponse.json(
          {
            error:
              "Esta conta pertence a um cliente. Use o login de cliente.",
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          error:
            "Conta de profissional não encontrada. Cadastre-se como profissional.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ user: data.user });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
