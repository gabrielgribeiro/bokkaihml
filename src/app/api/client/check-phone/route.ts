import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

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
    const { phone } = await request.json();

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

    const supabase = await createClient();

    // Try exact match on common phone formats
    const variants = formatPhoneVariants(digits);

    let client = null;
    for (const variant of variants) {
      const { data } = await supabase
        .from("clients")
        .select("name, email, auth_id")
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

    // Only allow login if client has an auth account
    if (!client.auth_id) {
      return NextResponse.json({ exists: false });
    }

    return NextResponse.json({
      exists: true,
      name: client.name,
      email_hint: maskEmail(client.email),
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
