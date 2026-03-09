import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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

      // Google users already have a verified email — mark custom_email_verified
      // so they are not redirected to the /verify page by middleware.
      const isGoogleUser =
        user.app_metadata?.provider === "google" ||
        user.identities?.some((id) => id.provider === "google");

      if (isGoogleUser && !user.app_metadata?.custom_email_verified) {
        try {
          const admin = createAdminClient();
          await admin.auth.admin.updateUserById(user.id, {
            app_metadata: {
              ...user.app_metadata,
              custom_email_verified: true,
            },
          });
        } catch {
          // Non-blocking — worst case the user will be redirected to /verify
        }
      }

      if (type === "client") {
        // Use the admin client to bypass RLS on the clients table — the RLS
        // policies on clients reference appointments which in turn reference
        // clients, causing infinite recursion when evaluated with a regular
        // (RLS-enabled) Supabase client.
        const admin = createAdminClient();

        // Ensure a client record exists in the clients table
        const { data: existingClient, error: lookupError } = await admin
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

          const { error: insertError } = await admin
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
