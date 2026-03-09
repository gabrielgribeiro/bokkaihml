import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const todayStr = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Sao_Paulo",
    });
    const [y, m] = todayStr.split("-").map(Number);
    const monthStartStr = `${y}-${String(m).padStart(2, "0")}-01`;
    const monthEnd = new Date(y, m, 0);
    const monthEndStr = monthEnd.toLocaleDateString("en-CA");

    // Get all appointments for this professional (owner sees members' too via store_id)
    const { data: appointments } = await supabase
      .from("appointments")
      .select("id, status, date, client_id, clients(id, name, email, phone, gender, birth_date)")
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`);

    if (!appointments || appointments.length === 0) {
      return NextResponse.json({
        total_clients: 0,
        gender_distribution: { male: 0, female: 0, other: 0, unknown: 0 },
        age_groups: {},
        clients: [],
        cancellation_rate: 0,
        completion_rate: 0,
        month_cancellation_rate: 0,
        total_appointments: 0,
        total_cancelled: 0,
        total_completed: 0,
      });
    }

    // Build client map
    const clientMap = new Map<
      string,
      {
        name: string;
        email: string;
        phone: string | null;
        gender: string | null;
        birth_date: string | null;
        visits: number;
        cancelled: number;
        last_visit_date: string | null;
      }
    >();

    let totalCancelled = 0;
    let totalCompleted = 0;
    let monthTotal = 0;
    let monthCancelled = 0;

    for (const appt of appointments) {
      const client = Array.isArray(appt.clients) ? appt.clients[0] : appt.clients;
      if (!client) continue;

      const clientId = appt.client_id;
      if (!clientMap.has(clientId)) {
        clientMap.set(clientId, {
          name: client.name ?? "—",
          email: (client as { email?: string }).email ?? "—",
          phone: (client as { phone?: string | null }).phone ?? null,
          gender: (client as { gender?: string | null }).gender ?? null,
          birth_date: (client as { birth_date?: string | null }).birth_date ?? null,
          visits: 0,
          cancelled: 0,
          last_visit_date: null,
        });
      }

      const entry = clientMap.get(clientId)!;

      if (appt.status === "cancelled") {
        totalCancelled++;
        entry.cancelled++;
      } else if (appt.status === "completed") {
        totalCompleted++;
        entry.visits++;
        if (!entry.last_visit_date || appt.date > entry.last_visit_date) {
          entry.last_visit_date = appt.date;
        }
      } else if (appt.status === "confirmed") {
        entry.visits++;
        if (!entry.last_visit_date || appt.date > entry.last_visit_date) {
          entry.last_visit_date = appt.date;
        }
      }

      // Month stats
      if (appt.date >= monthStartStr && appt.date <= monthEndStr) {
        monthTotal++;
        if (appt.status === "cancelled") monthCancelled++;
      }
    }

    // Gender distribution
    const genderDist = { male: 0, female: 0, other: 0, unknown: 0 };
    for (const client of clientMap.values()) {
      if (client.gender === "male") genderDist.male++;
      else if (client.gender === "female") genderDist.female++;
      else if (client.gender === "other") genderDist.other++;
      else genderDist.unknown++;
    }

    // Age groups
    const ageGroups: Record<string, number> = {
      "0-17": 0,
      "18-24": 0,
      "25-34": 0,
      "35-44": 0,
      "45-54": 0,
      "55+": 0,
      "Não informado": 0,
    };

    const today = new Date();
    for (const client of clientMap.values()) {
      if (!client.birth_date) {
        ageGroups["Não informado"]++;
        continue;
      }
      const birth = new Date(client.birth_date);
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }

      if (age < 18) ageGroups["0-17"]++;
      else if (age <= 24) ageGroups["18-24"]++;
      else if (age <= 34) ageGroups["25-34"]++;
      else if (age <= 44) ageGroups["35-44"]++;
      else if (age <= 54) ageGroups["45-54"]++;
      else ageGroups["55+"]++;
    }

    // All clients with full data
    const clientIds = Array.from(clientMap.keys());

    // Platform-wide client ratings (from all professionals who ever rated each client)
    const { data: clientRatingRows } = await supabase
      .from("appointments")
      .select("client_id, client_rating")
      .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
      .in("client_id", clientIds)
      .not("client_rating", "is", null);

    const ratingMap = new Map<string, { total: number; count: number }>();
    for (const r of clientRatingRows ?? []) {
      const entry = ratingMap.get(r.client_id) ?? { total: 0, count: 0 };
      entry.total += r.client_rating as number;
      entry.count += 1;
      ratingMap.set(r.client_id, entry);
    }

    const allClients = Array.from(clientMap.entries()).map(([id, c]) => {
      const rev = ratingMap.get(id);
      return {
        id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        gender: c.gender,
        birth_date: c.birth_date,
        visits: c.visits,
        cancelled: c.cancelled,
        last_visit_date: c.last_visit_date,
        avg_rating: rev ? Math.round((rev.total / rev.count) * 10) / 10 : null,
        review_count: rev?.count ?? 0,
      };
    });

    const totalAppointments = appointments.length;
    const cancellationRate =
      totalAppointments > 0 ? Math.round((totalCancelled / totalAppointments) * 100) : 0;
    const completionRate =
      totalAppointments > 0 ? Math.round((totalCompleted / totalAppointments) * 100) : 0;
    const monthCancellationRate =
      monthTotal > 0 ? Math.round((monthCancelled / monthTotal) * 100) : 0;

    return NextResponse.json({
      total_clients: clientMap.size,
      gender_distribution: genderDist,
      age_groups: ageGroups,
      clients: allClients,
      cancellation_rate: cancellationRate,
      completion_rate: completionRate,
      month_cancellation_rate: monthCancellationRate,
      total_appointments: totalAppointments,
      total_cancelled: totalCancelled,
      total_completed: totalCompleted,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
