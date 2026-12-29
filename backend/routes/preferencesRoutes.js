const express = require("express");
const { getPreferences, updatePreferences } = require("../controllers/preferencesController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/api/preferences", requireAuth, getPreferences);
router.put("/api/preferences", requireAuth, updatePreferences);

module.exports = router;
