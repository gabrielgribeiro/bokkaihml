import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";

// Helper: create a one-off Supabase client inside middleware
function createMiddlewareSupabase(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;

  let res = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        res = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          res.cookies.set(name, value, options)
        );
      },
    },
  });
  return supabase;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Fast path: skip heavy checks for public / API / static routes ──
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/invite/") ||
    pathname === "/" ||
    pathname === "/termos" ||
    pathname === "/privacidade"
  ) {
    const { supabaseResponse } = await updateSession(request);
    return supabaseResponse;
  }

  const { supabaseResponse, user } = await updateSession(request);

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

  // ── Routes that need a professional lookup (only ONE query, reused) ──
  const needsProfessionalCheck =
    (isClientDashboardRoute && user) ||
    (isClientAuthRoute && user) ||
    (isDashboardRoute && user);

  let isProfessional: boolean | null = null;
  if (needsProfessionalCheck) {
    const supabase = createMiddlewareSupabase(request);
    if (supabase) {
      const { data: professional } = await supabase
        .from("professionals")
        .select("id")
        .eq("id", user!.id)
        .maybeSingle();
      isProfessional = !!professional;
    }
  }

  // Unauthenticated users cannot access /client/* protected routes
  if (isClientDashboardRoute && !user) {
    const loginUrl = new URL("/client/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated users on /client/* protected routes: professionals → dashboard
  if (isClientDashboardRoute && user && isProfessional) {
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // Authenticated clients on client auth pages → redirect to client dashboard
  if (isClientAuthRoute && user && !isProfessional) {
    const clientDashboardUrl = new URL("/client/dashboard", request.url);
    return NextResponse.redirect(clientDashboardUrl);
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

  // For authenticated dashboard users, check onboarding status (reuse isProfessional)
  if (isDashboardRoute && user && isProfessional !== null) {
    if (!isProfessional && !isOnboardingRoute) {
      const onboardingUrl = new URL("/dashboard/onboarding", request.url);
      return NextResponse.redirect(onboardingUrl);
    }
    if (isProfessional && isOnboardingRoute) {
      const dashboardUrl = new URL("/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
