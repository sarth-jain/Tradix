const express = require("express");
const { getWallet, getTransactions } = require("../controllers/walletController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/api/wallet", getWallet);
router.get("/api/wallet/transactions", getTransactions);

module.exports = router;
