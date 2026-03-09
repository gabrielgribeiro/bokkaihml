// Simple in-memory rate limiter for API routes
// ⚠️ WARNING: This rate limiter uses in-memory storage which does NOT persist
// across serverless function invocations. In production on Vercel, each request
// may hit a different instance, making this rate limiter less effective.
// For production at scale, consider switching to @upstash/ratelimit with Redis.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Log warning once in development about serverless limitations
let hasLoggedWarning = false;

// Lazy cleanup: remove expired entries on each rateLimit() call to avoid
// accumulating stale intervals across serverless cold starts.
function cleanupExpired(now: number): void {
  for (const [key, entry] of rateLimitMap) {
    if (now >= entry.resetAt) {
      rateLimitMap.delete(key);
    }
  }
}

export interface RateLimitOptions {
  /** Max number of requests allowed in the window */
  limit: number;
  /** Window duration in seconds */
  windowInSeconds: number;
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const windowMs = options.windowInSeconds * 1000;

  // Log warning about serverless limitations (once per cold start)
  if (!hasLoggedWarning && process.env.NODE_ENV === "production") {
    console.warn(
      "[rate-limit] Using in-memory rate limiter. For better protection in serverless environments, consider using @upstash/ratelimit with Redis."
    );
    hasLoggedWarning = true;
  }

  // Lazily remove stale entries to prevent unbounded map growth
  cleanupExpired(now);

  const entry = rateLimitMap.get(key);

  if (!entry || now >= entry.resetAt) {
    // New window
    const newEntry: RateLimitEntry = {
      count: 1,
      resetAt: now + windowMs,
    };
    rateLimitMap.set(key, newEntry);
    return {
      success: true,
      limit: options.limit,
      remaining: options.limit - 1,
      resetAt: newEntry.resetAt,
    };
  }

  // Existing window
  entry.count++;
  const remaining = Math.max(0, options.limit - entry.count);

  if (entry.count > options.limit) {
    return {
      success: false,
      limit: options.limit,
      remaining: 0,
      resetAt: entry.resetAt,
    };
  }

  return {
    success: true,
    limit: options.limit,
    remaining,
    resetAt: entry.resetAt,
  };
}

/**
 * Helper to get client IP from request headers.
 * Works with Vercel, Cloudflare, and standard proxies.
 */
export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    "unknown"
  );
}

/**
 * Pre-configured rate limiters for common use cases
 */
export const RATE_LIMITS = {
  /** General API: 120 requests per minute */
  api: { limit: 120, windowInSeconds: 60 },
  /** Auth endpoints (login, register, verify): 10 per minute */
  auth: { limit: 10, windowInSeconds: 60 },
  /** Booking creation: 20 per minute */
  booking: { limit: 20, windowInSeconds: 60 },
  /** Email sending: 5 per minute */
  email: { limit: 5, windowInSeconds: 60 },
  /** Verification code attempts: 5 per 5 minutes */
  verify: { limit: 5, windowInSeconds: 300 },
} as const;
