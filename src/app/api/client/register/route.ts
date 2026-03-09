import { createAdminClient } from "@/lib/supabase/admin";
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

    if (password.length < 8) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 8 caracteres." },
        { status: 400 }
      );
    }

    if (!/(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return NextResponse.json(
        { error: "A senha deve conter pelo menos uma letra maiúscula e um número." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const adminClient = createAdminClient();

    // Create user via admin to auto-confirm email and avoid email verification loop
    const { data: adminAuthData, error: adminAuthError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role: "client" },
    });

    if (adminAuthError) {
      if (
        adminAuthError.message.includes("already registered") ||
        adminAuthError.message.includes("already been registered") ||
        adminAuthError.message.includes("User already registered") ||
        (adminAuthError as { code?: string }).code === "email_exists"
      ) {
        return NextResponse.json(
          { error: "Este e-mail já está cadastrado. Faça login." },
          { status: 400 }
        );
      }
      console.error("[register] adminAuthError:", adminAuthError);
      return NextResponse.json({ error: adminAuthError.message }, { status: 400 });
    }

    if (!adminAuthData.user) {
      console.error("[register] adminAuthData.user is null after createUser");
      return NextResponse.json(
        { error: "Erro ao criar usuário." },
        { status: 500 }
      );
    }

    // Sign in immediately to establish a session cookie in the response
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      console.error("[register] signInError (non-fatal):", signInError);
    }

    // Upsert client record using admin client to bypass RLS on server-side insert
    const { data: client, error: clientError } = await adminClient
      .from("clients")
      .upsert(
        {
          email,
          name: name.trim(),
          phone: phone ?? null,
          gender: gender ?? null,
          birth_date: birth_date ?? null,
          auth_id: adminAuthData.user.id,
        },
        { onConflict: "email" }
      )
      .select()
      .single();

    if (clientError || !client) {
      console.error("[register] clientError:", clientError);
      return NextResponse.json(
        { error: "Erro ao registrar cliente." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      user: { id: adminAuthData.user.id, email: adminAuthData.user.email },
      client,
    }, { status: 201 });
  } catch (err) {
    console.error("[register] unexpected error:", err);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
