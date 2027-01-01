const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const { createRateLimiter } = require("../middleware/rateLimit");
const limitAuth = createRateLimiter({ windowMs: 60000, maxRequests: 30 });

router.post("/api/auth/register", limitAuth, register);
router.post("/api/auth/login", limitAuth, login);
router.get("/api/auth/me", requireAuth, getMe);

// Legacy aliases preserved for backward compatibility
router.post("/register", limitAuth, register);
router.post("/login", limitAuth, login);

module.exports = router;
