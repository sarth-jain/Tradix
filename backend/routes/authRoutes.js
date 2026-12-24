const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/api/auth/register", register);
router.post("/api/auth/login", login);
router.get("/api/auth/me", requireAuth, getMe);

// Legacy aliases preserved for backward compatibility
router.post("/register", register);
router.post("/login", login);

module.exports = router;
