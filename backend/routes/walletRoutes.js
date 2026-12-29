const express = require("express");
const { getWallet, getTransactions, resetWallet } = require("../controllers/walletController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/api/wallet", requireAuth, getWallet);
router.get("/api/wallet/transactions", requireAuth, getTransactions);
router.post("/api/wallet/reset", requireAuth, resetWallet);

module.exports = router;
