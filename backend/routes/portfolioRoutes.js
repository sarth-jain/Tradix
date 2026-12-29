const express = require("express");
const {
  getHoldings,
  getPositions,
  getOrders,
  createOrder,
  cancelOrder,
  getAnalytics,
} = require("../controllers/portfolioController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/api/holdings", requireAuth, getHoldings);
router.get("/api/portfolio/analytics", requireAuth, getAnalytics);
router.get("/api/positions", requireAuth, getPositions);
router.get("/api/orders", requireAuth, getOrders);
router.post("/api/orders", requireAuth, createOrder);
router.post("/api/orders/:id/cancel", requireAuth, cancelOrder);

// Legacy aliases preserved (now protected & user-scoped)
router.get("/allHoldings", requireAuth, getHoldings);
router.get("/allPositions", requireAuth, getPositions);
router.get("/allOrders", requireAuth, getOrders);
router.post("/newOrder", requireAuth, createOrder);

module.exports = router;
