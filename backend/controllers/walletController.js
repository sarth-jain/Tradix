const { ensureWalletInitialized, formatWallet } = require("../services/walletService");
const tradingEngine = require("../services/tradingEngine");
const { TransactionModel } = require("../model/TransactionModel");
const { toRupees } = require("../utils/money");

async function getWallet(req, res, next) {
  try {
    const wallet = await ensureWalletInitialized(req.user.id);
    return res.status(200).json({ wallet: formatWallet(wallet) });
  } catch (err) {
    return next(err);
  }
}

async function getTransactions(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      TransactionModel.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      TransactionModel.countDocuments({ userId: req.user.id }),
    ]);

    const items = transactions.map((tx) => ({
      id: tx._id,
      type: tx.type,
      symbol: tx.symbol || null,
      qty: tx.qty ?? null,
      price: tx.pricePaise !== undefined ? toRupees(tx.pricePaise) : null,
      amount: toRupees(tx.amountPaise),
      balanceAfter: toRupees(tx.balanceAfterPaise),
      description: tx.description,
      createdAt: tx.createdAt,
    }));

    return res.status(200).json({
      transactions: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function resetWallet(req, res, next) {
  try {
    const result = await tradingEngine.resetPortfolio(req.user.id, req.body?.confirm);
    return res.status(200).json({
      message: "Virtual portfolio reset to ₹1,00,000.00.",
      wallet: result.wallet,
    });
  } catch (err) {
    if (err instanceof tradingEngine.TradingError) {
      return res.status(err.status).json({ message: err.message });
    }
    return next(err);
  }
}

module.exports = {
  getWallet,
  getTransactions,
  resetWallet,
};
