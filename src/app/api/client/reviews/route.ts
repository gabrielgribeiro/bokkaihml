import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/client/reviews?appointment_ids=id1,id2,...
// Returns reviews for the authenticated client's appointments
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Get client record
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("auth_id", user.id)
      .maybeSingle();

    if (!client) {
      return NextResponse.json(
        { error: "Perfil de cliente não encontrado." },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const appointmentIdsParam = searchParams.get("appointment_ids");

    if (!appointmentIdsParam) {
      return NextResponse.json({ reviews: [] });
    }

    const appointmentIds = appointmentIdsParam
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    if (appointmentIds.length === 0) {
      return NextResponse.json({ reviews: [] });
    }

    const { data: reviews, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("client_id", client.id)
      .in("appointment_id", appointmentIds);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ reviews: reviews ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
