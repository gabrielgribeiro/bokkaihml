import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, phone, gender, birth_date } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Nome, e-mail e senha são obrigatórios." },
        { status: 400 }
      );
    }

    if (name.trim().length < 2) {
      return NextResponse.json(
        { error: "O nome deve ter pelo menos 2 caracteres." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role: "client" },
      },
    });

    if (authError) {
      if (
        authError.message.includes("already registered") ||
        authError.message.includes("User already registered")
      ) {
        return NextResponse.json(
          { error: "Este e-mail já está cadastrado. Faça login." },
          { status: 400 }
        );
      }
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: "Erro ao criar usuário." },
        { status: 500 }
      );
    }

    // Upsert client record (link auth_id if client already exists by email)
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .upsert(
        {
          email,
          name: name.trim(),
          phone: phone ?? null,
          gender: gender ?? null,
          birth_date: birth_date ?? null,
          auth_id: authData.user.id,
        },
        { onConflict: "email" }
      )
      .select()
      .single();

    if (clientError || !client) {
      return NextResponse.json(
        { error: "Erro ao registrar cliente." },
        { status: 500 }
      );
    }

    return NextResponse.json({ user: authData.user, client }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
