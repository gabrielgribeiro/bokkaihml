import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const supabase = await createClient();

    const { data: professional, error } = await supabase
      .from("professionals")
      .select(
        "id, name, business_name, slug, business_type, description, address, phone, logo_url, cancellation_policy_minutes, slot_interval_minutes"
      )
      .eq("slug", slug)
      .single();

    if (error || !professional) {
      return NextResponse.json(
        { error: "Profissional não encontrado." },
        { status: 404 }
      );
    }

    const { data: services } = await supabase
      .from("services")
      .select("id, name, duration_minutes, price_cents")
      .eq("professional_id", professional.id)
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    return NextResponse.json({
      professional,
      services: services ?? [],
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
