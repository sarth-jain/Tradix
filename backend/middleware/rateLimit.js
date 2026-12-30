/**
 * Simple in-memory sliding-window rate limiter keyed by authenticated user ID (or IP).
 * Prevents abuse of AI endpoints without adding external dependencies.
 */
function createRateLimiter({ windowMs = 10 * 60 * 1000, maxRequests = 15, message } = {}) {
  const hits = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const key = req.user?.id ? `user:${req.user.id}` : `ip:${req.ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    const recent = (hits.get(key) || []).filter((ts) => ts > cutoff);
    if (recent.length >= maxRequests) {
      const retryAfterSec = Math.ceil((recent[0] + windowMs - now) / 1000);
      res.set("Retry-After", String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        message:
          message ||
          `Rate limit exceeded. Please wait ${Math.max(1, retryAfterSec)} seconds before trying again.`,
      });
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}

module.exports = { createRateLimiter };
