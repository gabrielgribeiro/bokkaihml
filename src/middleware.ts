import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);

  const { pathname } = request.nextUrl;
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isOnboardingRoute = pathname === "/dashboard/onboarding";
  const isAuthRoute = pathname === "/login" || pathname === "/register";
  const isVerifyRoute = pathname === "/verify";

  // Client auth routes (public)
  const isClientAuthRoute =
    pathname === "/client/login" ||
    pathname === "/client/register" ||
    pathname === "/client/forgot-password" ||
    pathname === "/client/reset-password";

  // Client protected routes
  const isClientDashboardRoute =
    pathname.startsWith("/client/") && !isClientAuthRoute;

  // Unauthenticated users cannot access /client/* protected routes
  if (isClientDashboardRoute && !user) {
    const loginUrl = new URL("/client/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated users on /client/* protected routes: check if professional trying to access client dashboard
  if (isClientDashboardRoute && user) {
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

      // Professionals should not access client dashboard
      if (professional) {
        const dashboardUrl = new URL("/dashboard", request.url);
        return NextResponse.redirect(dashboardUrl);
      }
    }
  }

  // Authenticated clients on client auth pages → redirect to client dashboard
  if (isClientAuthRoute && user) {
    // Only redirect if not a professional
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

      if (!professional) {
        const clientDashboardUrl = new URL("/client/dashboard", request.url);
        return NextResponse.redirect(clientDashboardUrl);
      }
    }
  }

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

  // Redirect unverified users to /verify (except when already there or on auth routes)
  if (isDashboardRoute && user && !user.app_metadata?.custom_email_verified && !isVerifyRoute) {
    const verifyUrl = new URL("/verify", request.url);
    return NextResponse.redirect(verifyUrl);
  }

  // Verified users on /verify page → redirect to dashboard
  if (isVerifyRoute && user?.app_metadata?.custom_email_verified) {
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
