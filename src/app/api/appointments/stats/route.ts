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

    // Compute current date in São Paulo timezone
    const todayStr = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Sao_Paulo",
    });
    const [y, m, d] = todayStr.split("-").map(Number);

    // Week bounds (Monday–Sunday)
    const todayDate = new Date(y, m - 1, d);
    const dow = todayDate.getDay(); // 0=Sun, 1=Mon, …
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const weekStart = new Date(y, m - 1, d + mondayOffset);
    const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
    const weekStartStr = weekStart.toLocaleDateString("en-CA");
    const weekEndStr = weekEnd.toLocaleDateString("en-CA");

    // Month bounds
    const monthStartStr = `${y}-${String(m).padStart(2, "0")}-01`;
    const monthEnd = new Date(y, m, 0);
    const monthEndStr = monthEnd.toLocaleDateString("en-CA");

    const [
      { count: today },
      { count: thisWeek },
      { count: thisMonth },
      { data: monthAppointments },
      { count: pendingCount },
    ] = await Promise.all([
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
        .eq("date", todayStr)
        .neq("status", "cancelled"),
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
        .gte("date", weekStartStr)
        .lte("date", weekEndStr)
        .neq("status", "cancelled"),
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
        .gte("date", monthStartStr)
        .lte("date", monthEndStr)
        .neq("status", "cancelled"),
      supabase
        .from("appointments")
        .select("price_cents, service_id, services(price_cents)")
        .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
        .gte("date", monthStartStr)
        .lte("date", monthEndStr)
        .in("status", ["confirmed", "completed"]),
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .or(`professional_id.eq.${user.id},store_id.eq.${user.id}`)
        .eq("status", "pending"),
    ]);

    const revenueMonth = (monthAppointments ?? []).reduce((sum, appt) => {
      // Use snapshot price if available, fallback to current service price
      if (appt.price_cents != null) return sum + appt.price_cents;
      const service = Array.isArray(appt.services)
        ? appt.services[0]
        : appt.services;
      return sum + ((service as { price_cents: number } | null)?.price_cents ?? 0);
    }, 0);

    return NextResponse.json({
      today: today ?? 0,
      this_week: thisWeek ?? 0,
      this_month: thisMonth ?? 0,
      revenue_month: revenueMonth,
      pending: pendingCount ?? 0,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
