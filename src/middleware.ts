import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);

  const { pathname } = request.nextUrl;
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isOnboardingRoute = pathname === "/dashboard/onboarding";
  const isAuthRoute = pathname === "/login" || pathname === "/register";

  // Unauthenticated users cannot access dashboard
  if (isDashboardRoute && !user) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated users should not see auth pages
  if (isAuthRoute && user) {
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // For authenticated dashboard users, check onboarding status
  if (isDashboardRoute && user) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      let checkResponse = NextResponse.next({ request });

      const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            checkResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              checkResponse.cookies.set(name, value, options)
            );
          },
        },
      });

      const { data: professional } = await supabase
        .from("professionals")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      const hasProfile = !!professional;

      // User has no profile and is not on onboarding → redirect to onboarding
      if (!hasProfile && !isOnboardingRoute) {
        const onboardingUrl = new URL("/dashboard/onboarding", request.url);
        return NextResponse.redirect(onboardingUrl);
      }

      // User already has a profile but tries to visit onboarding → redirect to dashboard
      if (hasProfile && isOnboardingRoute) {
        const dashboardUrl = new URL("/dashboard", request.url);
        return NextResponse.redirect(dashboardUrl);
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
