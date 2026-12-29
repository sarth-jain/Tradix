const express = require("express");
const {
  getWatchlists,
  createWatchlist,
  renameWatchlist,
  deleteWatchlist,
  addStockToWatchlist,
  removeStockFromWatchlist,
} = require("../controllers/watchlistController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/api/watchlists", requireAuth, getWatchlists);
router.post("/api/watchlists", requireAuth, createWatchlist);
router.put("/api/watchlists/:id", requireAuth, renameWatchlist);
router.delete("/api/watchlists/:id", requireAuth, deleteWatchlist);
router.post("/api/watchlists/:id/stocks", requireAuth, addStockToWatchlist);
router.delete("/api/watchlists/:id/stocks/:symbol", requireAuth, removeStockFromWatchlist);

module.exports = router;
