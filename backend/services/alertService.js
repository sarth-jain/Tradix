const { PriceAlertModel } = require("../model/PriceAlertModel");
const { NotificationModel } = require("../model/NotificationModel");
const marketDataService = require("./marketDataService");

function isConditionMet(alert, currentPrice) {
  if (!Number.isFinite(currentPrice)) return false;
  if (alert.condition === "ABOVE") {
    return currentPrice >= alert.targetPrice;
  }
  if (alert.condition === "BELOW") {
    return currentPrice <= alert.targetPrice;
  }
  return false;
}

/**
 * Evaluates active price alerts against current market data.
 * Uses an atomic ACTIVE -> TRIGGERED transition plus a unique { userId, alertId }
 * notification index to guarantee duplicate notifications cannot be emitted.
 */
async function evaluateActiveAlerts(filterUserId = null) {
  const query = { status: "ACTIVE" };
  if (filterUserId) {
    query.userId = filterUserId;
  }

  const activeAlerts = await PriceAlertModel.find(query);
  let triggeredCount = 0;
  let skippedUnavailable = 0;

  for (const alert of activeAlerts) {
    const quote = marketDataService.getStockQuote(alert.symbol);
    if (!quote || !Number.isFinite(quote.price)) {
      skippedUnavailable += 1;
      continue;
    }

    if (!isConditionMet(alert, quote.price)) {
      continue;
    }

    const updated = await PriceAlertModel.findOneAndUpdate(
      { _id: alert._id, status: "ACTIVE" },
      {
        $set: {
          status: "TRIGGERED",
          triggeredAt: new Date(),
          triggeredPrice: quote.price,
        },
      },
      { new: true }
    );

    // Another worker/run already triggered this alert
    if (!updated) {
      continue;
    }

    try {
      const directionLabel = alert.condition === "ABOVE" ? "rose above" : "fell below";
      await NotificationModel.create({
        userId: alert.userId,
        alertId: alert._id,
        symbol: alert.symbol,
        type: "PRICE_ALERT",
        title: `Price Alert: ${alert.symbol}`,
        message: `${alert.symbol} ${directionLabel} ₹${alert.targetPrice.toFixed(2)} (current demo LTP: ₹${quote.price.toFixed(2)}).`,
        isRead: false,
      });
      triggeredCount += 1;
    } catch (err) {
      // Ignore duplicate notification index errors cleanly
      if (err.code !== 11000) {
        throw err;
      }
    }
  }

  return {
    checkedCount: activeAlerts.length,
    triggeredCount,
    skippedUnavailable,
  };
}

module.exports = {
  isConditionMet,
  evaluateActiveAlerts,
};
