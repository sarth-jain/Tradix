const express = require("express");
const { getAiStatus, chatWithAi } = require("../controllers/aiController");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();

const aiRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000, // 10 minutes
  maxRequests: 20,
  message: "Tradix AI rate limit reached (20 requests per 10 minutes). Please try again shortly.",
});

router.get("/api/ai/status", requireAuth, getAiStatus);
router.post("/api/ai/chat", requireAuth, aiRateLimiter, chatWithAi);

module.exports = router;
