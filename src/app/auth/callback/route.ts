import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const type = searchParams.get("type"); // "professional" or "client"
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const user = data.user;

      if (type === "client") {
        // Ensure a client record exists in the clients table
        const { data: existingClient, error: lookupError } = await supabase
          .from("clients")
          .select("id")
          .eq("auth_id", user.id)
          .maybeSingle();

        if (lookupError) {
          return NextResponse.redirect(`${origin}/client/login?error=oauth`);
        }

        if (!existingClient) {
          const name =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email?.split("@")[0] ||
            "Cliente";

          const { error: insertError } = await supabase
            .from("clients")
            .insert({
              auth_id: user.id,
              name,
              email: user.email,
            });

          if (insertError) {
            return NextResponse.redirect(`${origin}/client/login?error=oauth`);
          }
        }

        const redirectUrl = next || `${origin}/client/dashboard`;
        return NextResponse.redirect(redirectUrl);
      }

      // Professional flow — check if the professional has completed onboarding
      const { data: professional } = await supabase
        .from("professionals")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (!professional) {
        return NextResponse.redirect(`${origin}/dashboard/onboarding`);
      }

      const redirectUrl = next || `${origin}/dashboard`;
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth`);
}
