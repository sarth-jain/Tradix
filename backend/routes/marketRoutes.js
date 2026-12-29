const express = require("express");
const {
  getIndices,
  getStocks,
  getStockDetails,
  getStockHistory,
} = require("../controllers/marketController");

const router = express.Router();

router.get("/api/market/indices", getIndices);
router.get("/api/market/stocks", getStocks);
router.get("/api/market/stocks/:symbol", getStockDetails);
router.get("/api/market/stocks/:symbol/history", getStockHistory);

module.exports = router;
