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
        "id, name, business_name, slug, business_type, description, about, address, phone, logo_url, theme_color, instagram, facebook, website, cancellation_policy_minutes, slot_interval_minutes"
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
      .select("id, name, duration_minutes, price_cents, image_url, description, category")
      .eq("professional_id", professional.id)
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    const [{ data: availability }, { data: blockedDates }] = await Promise.all([
      supabase
        .from("availability")
        .select("day_of_week, active")
        .eq("professional_id", professional.id)
        .eq("active", true),
      supabase
        .from("blocked_dates")
        .select("date")
        .eq("professional_id", professional.id),
    ]);

    const activeDaysOfWeek = (availability ?? []).map(
      (a: { day_of_week: number }) => a.day_of_week
    );
    const blockedDatesList = (blockedDates ?? []).map(
      (b: { date: string }) => b.date
    );

    return NextResponse.json(
      {
        professional,
        services: services ?? [],
        activeDaysOfWeek,
        blockedDates: blockedDatesList,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
