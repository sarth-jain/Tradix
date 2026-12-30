const express = require("express");
const {
  getJournalEntries,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
} = require("../controllers/journalController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/api/journal", requireAuth, getJournalEntries);
router.post("/api/journal", requireAuth, createJournalEntry);
router.put("/api/journal/:id", requireAuth, updateJournalEntry);
router.delete("/api/journal/:id", requireAuth, deleteJournalEntry);

module.exports = router;
