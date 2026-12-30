const crypto = require("crypto");

// Generate an ephemeral fallback secret for local development only if JWT_SECRET is omitted.
const devFallbackSecret = crypto.randomBytes(32).toString("hex");

function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production.");
  }
  console.warn(
    "[config] JWT_SECRET is not set in .env; using an ephemeral dev secret (tokens reset on restart)."
  );
  return devFallbackSecret;
}

const JWT_SECRET = getJwtSecret();

module.exports = {
  PORT: process.env.PORT || 3002,
  MONGO_URL: process.env.MONGO_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  DASHBOARD_URL: process.env.DASHBOARD_URL || "http://localhost:3001",
  INITIAL_VIRTUAL_BALANCE_PAISE: 10000000, // ₹1,00,000.00
  AI_API_KEY: process.env.AI_API_KEY || "",
  AI_PROVIDER: (process.env.AI_PROVIDER || "gemini").toLowerCase(),
  AI_MODEL: process.env.AI_MODEL || "",
};
