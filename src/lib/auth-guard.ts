import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/**
 * Server-side check: redirects team members (role "member") away from
 * admin-only dashboard pages. Call at the top of admin page components.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("team_members")
    .select("role, accepted_at")
    .eq("professional_id", user.id)
    .not("accepted_at", "is", null)
    .limit(1)
    .maybeSingle();

  if (membership?.role === "member") {
    redirect("/dashboard");
  }
}
