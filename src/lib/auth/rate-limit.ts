interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * In-memory sliding-window rate limiter suitable for API protection.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = buckets.get(key) ?? { timestamps: [] };
  const valid = existing.timestamps.filter((ts) => ts > cutoff);

  if (valid.length >= limit) {
    const oldest = valid[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, { timestamps: valid });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  valid.push(now);
  buckets.set(key, { timestamps: valid });

  return {
    allowed: true,
    remaining: Math.max(0, limit - valid.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") ?? "local";
}
