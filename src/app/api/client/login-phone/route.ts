import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

function formatPhoneVariants(digits: string): string[] {
  const variants = [digits];
  if (digits.length === 11) {
    variants.push(
      `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
    );
    variants.push(
      `(${digits.slice(0, 2)})${digits.slice(2, 7)}-${digits.slice(7)}`
    );
    variants.push(
      `${digits.slice(0, 2)}${digits.slice(2, 7)}-${digits.slice(7)}`
    );
  } else if (digits.length === 10) {
    variants.push(
      `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
    );
    variants.push(
      `(${digits.slice(0, 2)})${digits.slice(2, 6)}-${digits.slice(6)}`
    );
  }
  return variants;
}

export async function POST(request: NextRequest) {
  try {
    const { phone, password } = await request.json();

    if (!phone || !password) {
      return NextResponse.json(
        { error: "Telefone e senha são obrigatórios." },
        { status: 400 }
      );
    }

    const digits = normalizePhone(phone);

    if (digits.length < 10 || digits.length > 11) {
      return NextResponse.json(
        { error: "Telefone inválido." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Find client by phone
    const variants = formatPhoneVariants(digits);
    let client = null;

    for (const variant of variants) {
      const { data } = await supabase
        .from("clients")
        .select("id, name, email, phone, auth_id")
        .eq("phone", variant)
        .maybeSingle();

      if (data) {
        client = data;
        break;
      }
    }

    if (!client || !client.email) {
      return NextResponse.json(
        { error: "Nenhuma conta encontrada com este telefone." },
        { status: 404 }
      );
    }

    if (!client.auth_id) {
      return NextResponse.json(
        { error: "Esta conta não possui senha configurada. Faça um novo cadastro." },
        { status: 400 }
      );
    }

    // Sign in with the found email
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: client.email,
        password,
      });

    if (authError) {
      if (
        authError.message.includes("Invalid login credentials") ||
        authError.message.includes("invalid_credentials")
      ) {
        return NextResponse.json(
          { error: "Senha incorreta. Verifique e tente novamente." },
          { status: 401 }
        );
      }
      return NextResponse.json({ error: authError.message }, { status: 401 });
    }

    // Check if this user is a professional (not a client)
    const { data: professional } = await supabase
      .from("professionals")
      .select("id")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (professional) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "Esta conta pertence a um profissional. Use o login de profissional.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      user: authData.user,
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        phone: client.phone,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
