import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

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

// Cache limiters by window config to avoid recreating on every call
const limiterCache = new Map<string, Ratelimit>();

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function getLimiter(redis: Redis, limit: number, windowInSeconds: number): Ratelimit {
  const cacheKey = `${limit}:${windowInSeconds}`;
  if (!limiterCache.has(cacheKey)) {
    limiterCache.set(
      cacheKey,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowInSeconds} s`),
        analytics: false,
      })
    );
  }
  return limiterCache.get(cacheKey)!;
}

/** Allow all requests if Redis is not configured (e.g. local dev without Upstash). */
export async function rateLimit(
  key: string,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const redis = getRedis();
  if (!redis) {
    return { success: true, limit: options.limit, remaining: options.limit, resetAt: 0 };
  }
  try {
    const limiter = getLimiter(redis, options.limit, options.windowInSeconds);
    const { success, limit, remaining, reset } = await limiter.limit(key);
    return { success, limit, remaining, resetAt: Number(reset) };
  } catch {
    // Fail open: don't block requests if Redis is unavailable
    return { success: true, limit: options.limit, remaining: options.limit, resetAt: 0 };
  }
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
