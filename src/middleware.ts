import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";
import { rateLimit, getClientIp, RATE_LIMITS, type RateLimitOptions } from "@/lib/rate-limit";

/** Returns a 429 JSON response with rate-limit headers */
function rateLimitedResponse(
  limit: number,
  remaining: number,
  resetAt: number
): NextResponse {
  const retryAfter = Math.ceil((resetAt - Date.now()) / 1000);
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "X-RateLimit-Limit": String(limit),
        "X-RateLimit-Remaining": String(remaining),
        "X-RateLimit-Reset": String(resetAt),
        "Retry-After": String(retryAfter),
      },
    }
  );
}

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
    // Apply rate limiting to API routes
    if (pathname.startsWith("/api/")) {
      // Cron routes use API key auth — skip rate limiting
      if (!pathname.startsWith("/api/cron/")) {
        const ip = getClientIp(request);
        let options: RateLimitOptions = RATE_LIMITS.api;

        if (pathname.startsWith("/api/auth/") || pathname.startsWith("/api/client/login") || pathname.startsWith("/api/client/register") || pathname.startsWith("/api/client/forgot-password") || pathname.startsWith("/api/client/reset-password")) {
          options = RATE_LIMITS.auth;
        } else if (
          pathname === "/api/appointments" &&
          request.method === "POST"
        ) {
          options = RATE_LIMITS.booking;
        }

        const result = await rateLimit(`${ip}:${pathname}`, options);
        if (!result.success) {
          return rateLimitedResponse(result.limit, result.remaining, result.resetAt);
        }
      }
    }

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
    (isDashboardRoute && user) ||
    (isAuthRoute && user);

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
    if (isProfessional === false) {
      const clientDashboardUrl = new URL("/client/dashboard", request.url);
      return NextResponse.redirect(clientDashboardUrl);
    }
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // Google OAuth users have their email verified by Google — treat as verified
  const isGoogleUser =
    user?.app_metadata?.provider === "google" ||
    user?.identities?.some((id: { provider: string }) => id.provider === "google");

  const isEmailVerified =
    user?.app_metadata?.custom_email_verified || isGoogleUser;

  // Redirect unverified users to /verify (except when already there or on auth routes)
  if (isDashboardRoute && user && !isEmailVerified && !isVerifyRoute) {
    const verifyUrl = new URL("/verify", request.url);
    return NextResponse.redirect(verifyUrl);
  }

  // Verified users on /verify page → redirect to dashboard
  if (isVerifyRoute && isEmailVerified) {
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
