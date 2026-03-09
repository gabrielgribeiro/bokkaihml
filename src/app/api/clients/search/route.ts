import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";
import { normalizePhone, formatPhoneVariants } from "@/lib/phone";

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

    // Use adminClient to bypass RLS on clients table — the professional's
    // session has no SELECT policy there (clients can only see their own row).
    const adminClient = createAdminClient();
    const { data: clients } = await adminClient
      .from("clients")
      .select("id, name, email, phone")
      .in("phone", variants)
      .limit(1);

    const client = clients?.[0] ?? null;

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
