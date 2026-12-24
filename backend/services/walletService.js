const { INITIAL_VIRTUAL_BALANCE_PAISE } = require("../config/env");
const { WalletModel } = require("../model/WalletModel");
const { TransactionModel } = require("../model/TransactionModel");
const { toRupees } = require("../utils/money");

/**
 * Ensures a user has a virtual trading wallet initialized with ₹1,00,000 exactly once.
 * Uses upsert + $setOnInsert so concurrent requests cannot grant the starting bonus twice.
 */
async function ensureWalletInitialized(userId) {
  const result = await WalletModel.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: {
        userId,
        balancePaise: INITIAL_VIRTUAL_BALANCE_PAISE,
        reservedPaise: 0,
        realizedPnlPaise: 0,
        initialGrantIssued: true,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      includeResultMetadata: true,
    }
  );

  const wallet = result.value;
  const wasCreated = !result.lastErrorObject?.updatedExisting;

  if (wasCreated) {
    await TransactionModel.create({
      userId,
      type: "INITIAL_GRANT",
      amountPaise: INITIAL_VIRTUAL_BALANCE_PAISE,
      balanceAfterPaise: INITIAL_VIRTUAL_BALANCE_PAISE,
      description: "Initial virtual trading capital (₹1,00,000.00)",
    });
  }

  return wallet;
}

function formatWallet(wallet) {
  const availablePaise = Math.max(0, wallet.balancePaise - wallet.reservedPaise);
  return {
    balancePaise: wallet.balancePaise,
    reservedPaise: wallet.reservedPaise,
    availablePaise,
    realizedPnlPaise: wallet.realizedPnlPaise,
    balance: toRupees(wallet.balancePaise),
    reserved: toRupees(wallet.reservedPaise),
    available: toRupees(availablePaise),
    realizedPnl: toRupees(wallet.realizedPnlPaise),
    initialGrantIssued: wallet.initialGrantIssued,
    updatedAt: wallet.updatedAt,
  };
}

module.exports = {
  ensureWalletInitialized,
  formatWallet,
};
