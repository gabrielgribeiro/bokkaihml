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

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return NextResponse.json(
        { error: "Telefone é obrigatório." },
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

    const variants = formatPhoneVariants(digits);

    let client = null;
    for (const variant of variants) {
      const { data } = await supabase
        .from("clients")
        .select("id, name, email, phone")
        .eq("phone", variant)
        .maybeSingle();

      if (data) {
        client = data;
        break;
      }
    }

    if (!client) {
      return NextResponse.json({ exists: false });
    }

    return NextResponse.json({
      exists: true,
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
