import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// POST /api/reviews — cliente cria avaliação
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { appointment_id, rating, comment, photos } = await request.json();

    if (!appointment_id || !rating) {
      return NextResponse.json(
        { error: "Dados obrigatórios não fornecidos." },
        { status: 400 }
      );
    }

    if (typeof rating !== "number" || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Avaliação deve ser entre 1 e 5 estrelas." },
        { status: 400 }
      );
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

    // Validate appointment belongs to client and is completed
    const { data: appointment, error: appointmentError } = await supabase
      .from("appointments")
      .select("id, status, professional_id, service_id, client_id")
      .eq("id", appointment_id)
      .eq("client_id", client.id)
      .maybeSingle();

    if (appointmentError || !appointment) {
      return NextResponse.json(
        { error: "Agendamento não encontrado." },
        { status: 404 }
      );
    }

    if (appointment.status !== "completed") {
      return NextResponse.json(
        { error: "Apenas agendamentos concluídos podem ser avaliados." },
        { status: 400 }
      );
    }

    // Check no existing review for this appointment
    const { data: existingReview } = await supabase
      .from("reviews")
      .select("id")
      .eq("appointment_id", appointment_id)
      .maybeSingle();

    if (existingReview) {
      return NextResponse.json(
        { error: "Este agendamento já foi avaliado." },
        { status: 409 }
      );
    }

    const { data: review, error: insertError } = await supabase
      .from("reviews")
      .insert({
        appointment_id,
        professional_id: appointment.professional_id,
        client_id: client.id,
        service_id: appointment.service_id,
        rating,
        comment: comment || null,
        photos: photos ?? [],
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

// GET /api/reviews?professional_id=xxx&rating=5&limit=10&offset=0
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);

    const professionalId = searchParams.get("professional_id");
    if (!professionalId) {
      return NextResponse.json(
        { error: "professional_id é obrigatório." },
        { status: 400 }
      );
    }

    const ratingFilter = searchParams.get("rating");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 100);
    const offset = Math.max(parseInt(searchParams.get("offset") ?? "0"), 0);

    let query = supabase
      .from("reviews")
      .select(
        `id, appointment_id, professional_id, client_id, service_id, rating, comment, photos, reply, replied_at, created_at,
         clients(name, avatar_url),
         services(name)`,
        { count: "exact" }
      )
      .eq("professional_id", professionalId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (ratingFilter) {
      query = query.eq("rating", parseInt(ratingFilter));
    }

    const { data: reviews, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Calculate aggregate stats (unfiltered)
    const { data: statsData } = await supabase
      .from("reviews")
      .select("rating")
      .eq("professional_id", professionalId);

    const totalReviews = statsData?.length ?? 0;
    const averageRating =
      totalReviews > 0
        ? statsData!.reduce((sum, r) => sum + r.rating, 0) / totalReviews
        : 0;

    // Build distribution
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    statsData?.forEach((r) => {
      distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
    });

    return NextResponse.json({
      reviews: reviews ?? [],
      total: count ?? 0,
      average_rating: Math.round(averageRating * 10) / 10,
      total_reviews: totalReviews,
      distribution,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
