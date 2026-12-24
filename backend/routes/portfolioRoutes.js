const express = require("express");
const {
  getHoldings,
  getPositions,
  getOrders,
  createOrder,
} = require("../controllers/portfolioController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/api/holdings", getHoldings);
router.get("/api/positions", getPositions);
router.get("/api/orders", getOrders);
router.post("/api/orders", createOrder);

// Legacy aliases preserved (now protected & user-scoped)
router.get("/allHoldings", getHoldings);
router.get("/allPositions", getPositions);
router.get("/allOrders", getOrders);
router.post("/newOrder", createOrder);

module.exports = router;
