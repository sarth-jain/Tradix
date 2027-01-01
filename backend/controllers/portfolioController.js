const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");
const marketDataService = require("../services/marketDataService");
const tradingEngine = require("../services/tradingEngine");
const analyticsService = require("../services/analyticsService");
const { toPaise, toRupees } = require("../utils/money");

async function getHoldings(req, res, next) {
  try {
    const holdings = await HoldingsModel.find({ userId: req.user.id }).sort({ name: 1 });

    const enriched = holdings.map((holding) => {
      const quote = marketDataService.getStockQuote(holding.name);
      const currentPrice = quote ? quote.price : holding.price;
      const avgPrice = holding.avgPaise !== undefined ? toRupees(holding.avgPaise) : holding.avg;
      const investedPaise = toPaise(avgPrice) * holding.qty;
      const currentPaise = toPaise(currentPrice) * holding.qty;
      const pnlPaise = currentPaise - investedPaise;
      const netPercent =
        investedPaise > 0 ? ((pnlPaise / investedPaise) * 100).toFixed(2) : "0.00";

      return {
        _id: holding._id,
        name: holding.name,
        qty: holding.qty,
        reservedQty: holding.reservedQty || 0,
        availableQty: Math.max(0, holding.qty - (holding.reservedQty || 0)),
        avg: avgPrice,
        price: currentPrice,
        sector: quote ? quote.sector : holding.sector || "General",
        investedValue: toRupees(investedPaise),
        currentValue: toRupees(currentPaise),
        unrealizedPnl: toRupees(pnlPaise),
        net: `${pnlPaise >= 0 ? "+" : ""}${netPercent}%`,
        day: quote ? `${quote.changePercent >= 0 ? "+" : ""}${quote.changePercent}%` : holding.day,
        isLoss: quote ? quote.isDown : pnlPaise < 0,
      };
    });

    return res.json(enriched);
  } catch (err) {
    return next(err);
  }
}

async function getPositions(req, res, next) {
  try {
    const positions = await PositionsModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json(positions);
  } catch (err) {
    return next(err);
  }
}

async function getOrders(req, res, next) {
  try {
    const orders = await OrdersModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
}

async function createOrder(req, res, next) {
  try {
    const idempotencyKey = req.body.idempotencyKey || req.headers["idempotency-key"];
    const result = await tradingEngine.placeOrder(req.user.id, {
      ...req.body,
      idempotencyKey,
    });

    const status = result.idempotentReplay ? 200 : 201;
    return res.status(status).json({
      message:
        result.idempotentReplay ? "Order already recorded." : result.order.status === "PENDING"
          ? "Limit order placed and funds/shares reserved."
          : "Order executed successfully.",
      order: result.order,
      wallet: result.wallet,
      idempotentReplay: result.idempotentReplay,
    });
  } catch (err) {
    if (err instanceof tradingEngine.TradingError) {
      return res.status(err.status).json({
        message: err.message,
        ...(err.order ? { order: err.order } : {}),
      });
    }
    return next(err);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const result = await tradingEngine.cancelOrder(req.user.id, req.params.id);
    return res.status(200).json({
      message: "Pending order cancelled.",
      order: result.order,
      wallet: result.wallet,
    });
  } catch (err) {
    if (err instanceof tradingEngine.TradingError) {
      return res.status(err.status).json({ message: err.message });
    }
    return next(err);
  }
}

async function getAnalytics(req, res, next) {
  try {
    const analytics = await analyticsService.getPortfolioAnalytics(req.user.id);
    return res.status(200).json(analytics);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHoldings,
  getPositions,
  getOrders,
  createOrder,
  cancelOrder,
  getAnalytics,
};
