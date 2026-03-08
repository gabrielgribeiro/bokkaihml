import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const {
      business_name,
      business_type,
      slug,
      description,
      address,
      phone,
      slot_interval_minutes,
      cancellation_policy_minutes,
      service_mode,
    } = await request.json();

    if (!business_name || !slug) {
      return NextResponse.json(
        { error: "Nome do negócio e slug são obrigatórios." },
        { status: 400 }
      );
    }

    const slugPattern = /^[a-z0-9-]+$/;
    if (!slugPattern.test(slug)) {
      return NextResponse.json(
        { error: "Slug inválido. Use apenas letras minúsculas, números e hífens." },
        { status: 400 }
      );
    }

    // Check slug uniqueness
    const { data: existing } = await supabase
      .from("professionals")
      .select("id")
      .eq("slug", slug)
      .neq("id", user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Este slug já está em uso. Escolha outro." },
        { status: 409 }
      );
    }

    const professionalData = {
      id: user.id,
      email: user.email!,
      name: user.user_metadata?.name || "",
      business_name,
      slug,
      business_type: business_type || user.user_metadata?.business_type || "other",
      description: description || null,
      address: address || null,
      phone: phone || null,
      slot_interval_minutes: slot_interval_minutes || 30,
      cancellation_policy_minutes: cancellation_policy_minutes ?? 60,
      service_mode: service_mode || "presencial",
    };

    const { error } = await supabase
      .from("professionals")
      .upsert(professionalData, { onConflict: "id" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("professionals")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Profissional não encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ professional: data });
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

    const {
      logo_url,
      banner_url,
      about,
      theme_color,
      instagram,
      facebook,
      website,
      service_mode,
    } = await request.json();

    const updateData: Record<string, unknown> = {
      logo_url: logo_url ?? null,
      banner_url: banner_url ?? null,
      about: about || null,
      theme_color: theme_color || "#1E3A5F",
      instagram: instagram || null,
      facebook: facebook || null,
      website: website || null,
    };
    if (service_mode) updateData.service_mode = service_mode;

    const { data, error } = await supabase
      .from("professionals")
      .update(updateData)
      .eq("id", user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ professional: data });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

