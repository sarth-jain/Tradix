const { INITIAL_VIRTUAL_BALANCE_PAISE } = require("../config/env");
const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { PositionsModel } = require("../model/PositionsModel");
const { WalletModel } = require("../model/WalletModel");
const { TransactionModel } = require("../model/TransactionModel");
const { PortfolioSnapshotModel } = require("../model/PortfolioSnapshotModel");
const marketDataService = require("./marketDataService");
const { ensureWalletInitialized, formatWallet } = require("./walletService");
const { recordPortfolioSnapshot } = require("./analyticsService");
const { toPaise, toRupees } = require("../utils/money");

class TradingError extends Error {
  constructor(message, status = 400, order = null) {
    super(message);
    this.status = status;
    this.order = order;
  }
}

/**
 * Simulated Order Execution Rules:
 * 1. MARKET orders execute immediately against the current market feed quote.
 * 2. LIMIT BUY executes immediately if limitPrice >= marketPrice; otherwise it is PENDING
 *    and reserves (qty * limitPrice) in wallet.reservedPaise.
 * 3. LIMIT SELL executes immediately if limitPrice <= marketPrice; otherwise it is PENDING
 *    and reserves qty in holding.reservedQty so shares cannot be double-sold.
 * 4. Every monetary balance & holding check uses atomic MongoDB conditional updates ($expr).
 */
async function placeOrder(userId, rawOrder) {
  const symbol = String(rawOrder.name || rawOrder.symbol || "").trim().toUpperCase();
  const mode = String(rawOrder.mode || "").trim().toUpperCase();
  const orderType = String(rawOrder.orderType || "MARKET").trim().toUpperCase();
  const qty = Number(rawOrder.qty);
  const idempotencyKey = rawOrder.idempotencyKey ? String(rawOrder.idempotencyKey).trim() : undefined;

  if (!symbol) {
    throw new TradingError("Stock symbol is required.", 400);
  }
  if (!["BUY", "SELL"].includes(mode)) {
    throw new TradingError("Order mode must be BUY or SELL.", 400);
  }
  if (!["MARKET", "LIMIT"].includes(orderType)) {
    throw new TradingError("Order type must be MARKET or LIMIT.", 400);
  }
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new TradingError("Quantity must be a positive whole number.", 400);
  }

  const quote = marketDataService.getStockQuote(symbol);
  if (!quote) {
    throw new TradingError(`Unsupported or unknown stock symbol '${symbol}'.`, 400);
  }

  let limitPrice = null;
  if (orderType === "LIMIT") {
    limitPrice = Number(rawOrder.price ?? rawOrder.limitPrice);
    if (!Number.isFinite(limitPrice) || limitPrice <= 0) {
      throw new TradingError("Limit orders require a valid positive limit price.", 400);
    }
  }

  await ensureWalletInitialized(userId);

  if (idempotencyKey) {
    const existingOrder = await OrdersModel.findOne({ userId, idempotencyKey });
    if (existingOrder) {
      const wallet = await WalletModel.findOne({ userId });
      return {
        order: existingOrder,
        wallet: formatWallet(wallet),
        idempotentReplay: true,
      };
    }
  }

  try {
    if (mode === "BUY") {
      if (orderType === "MARKET" || limitPrice >= quote.price) {
        return await executeImmediateBuy({
          userId,
          quote,
          qty,
          orderType,
          idempotencyKey,
        });
      }
      return await placePendingLimitBuy({
        userId,
        quote,
        qty,
        limitPrice,
        idempotencyKey,
      });
    }

    if (orderType === "MARKET" || limitPrice <= quote.price) {
      return await executeImmediateSell({
        userId,
        quote,
        qty,
        orderType,
        idempotencyKey,
      });
    }
    return await placePendingLimitSell({
      userId,
      quote,
      qty,
      limitPrice,
      idempotencyKey,
    });
  } catch (err) {
    // Handle concurrent duplicate request hitting the unique idempotency index
    if (err.code === 11000 && idempotencyKey) {
      const existingOrder = await OrdersModel.findOne({ userId, idempotencyKey });
      const wallet = await WalletModel.findOne({ userId });
      if (existingOrder) {
        return {
          order: existingOrder,
          wallet: formatWallet(wallet),
          idempotentReplay: true,
        };
      }
    }
    throw err;
  }
}

async function executeImmediateBuy({ userId, quote, qty, orderType, idempotencyKey }) {
  const execPrice = quote.price;
  const execPricePaise = toPaise(execPrice);
  const totalCostPaise = execPricePaise * qty;

  // Atomic guard: available balance (balancePaise - reservedPaise) must cover totalCostPaise
  const debitedWallet = await WalletModel.findOneAndUpdate(
    {
      userId,
      $expr: {
        $gte: [{ $subtract: ["$balancePaise", "$reservedPaise"] }, totalCostPaise],
      },
    },
    { $inc: { balancePaise: -totalCostPaise } },
    { new: true }
  );

  if (!debitedWallet) {
    const rejectedOrder = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: execPrice,
      mode: "BUY",
      orderType,
      status: "REJECTED",
      rejectionReason: "Insufficient available virtual balance.",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
    throw new TradingError(
      `Insufficient available balance. Required ₹${toRupees(totalCostPaise).toFixed(2)}.`,
      400,
      rejectedOrder
    );
  }

  try {
    // Update weighted-average holding atomically
    const existingHolding = await HoldingsModel.findOne({ userId, name: quote.symbol });
    if (existingHolding) {
      const oldQty = existingHolding.qty;
      const oldAvgPaise = existingHolding.avgPaise ?? toPaise(existingHolding.avg);
      const newQty = oldQty + qty;
      const newAvgPaise = Math.round(
        (oldQty * oldAvgPaise + qty * execPricePaise) / newQty
      );

      existingHolding.qty = newQty;
      existingHolding.avgPaise = newAvgPaise;
      existingHolding.avg = toRupees(newAvgPaise);
      existingHolding.price = execPrice;
      existingHolding.sector = quote.sector;
      await existingHolding.save();
    } else {
      await HoldingsModel.create({
        userId,
        name: quote.symbol,
        qty,
        reservedQty: 0,
        avg: execPrice,
        avgPaise: execPricePaise,
        price: execPrice,
        sector: quote.sector,
        day: `${quote.changePercent >= 0 ? "+" : ""}${quote.changePercent}%`,
        net: "0.00%",
        isLoss: false,
      });
    }

    const order = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: execPrice,
      executedPrice: execPrice,
      executedAt: new Date(),
      mode: "BUY",
      orderType,
      status: "EXECUTED",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    await TransactionModel.create({
      userId,
      type: "BUY",
      symbol: quote.symbol,
      qty,
      pricePaise: execPricePaise,
      amountPaise: -totalCostPaise,
      balanceAfterPaise: debitedWallet.balancePaise,
      orderId: order._id,
      description: `Bought ${qty} ${quote.symbol} @ ₹${execPrice.toFixed(2)}`,
    });

    await recordPortfolioSnapshot(userId);

    return {
      order,
      wallet: formatWallet(debitedWallet),
      idempotentReplay: false,
    };
  } catch (err) {
    // Compensating rollback so wallet balance never drifts if order/holding write fails
    await WalletModel.updateOne({ userId }, { $inc: { balancePaise: totalCostPaise } });
    throw err;
  }
}

async function placePendingLimitBuy({ userId, quote, qty, limitPrice, idempotencyKey }) {
  const limitPricePaise = toPaise(limitPrice);
  const reservePaise = limitPricePaise * qty;

  const updatedWallet = await WalletModel.findOneAndUpdate(
    {
      userId,
      $expr: {
        $gte: [{ $subtract: ["$balancePaise", "$reservedPaise"] }, reservePaise],
      },
    },
    { $inc: { reservedPaise: reservePaise } },
    { new: true }
  );

  if (!updatedWallet) {
    const rejectedOrder = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: limitPrice,
      mode: "BUY",
      orderType: "LIMIT",
      status: "REJECTED",
      rejectionReason: "Insufficient available virtual balance to reserve limit order.",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
    throw new TradingError(
      `Insufficient available balance to reserve ₹${toRupees(reservePaise).toFixed(2)}.`,
      400,
      rejectedOrder
    );
  }

  try {
    const order = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: limitPrice,
      mode: "BUY",
      orderType: "LIMIT",
      status: "PENDING",
      reservedPaise: reservePaise,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    await TransactionModel.create({
      userId,
      type: "RESERVE",
      symbol: quote.symbol,
      qty,
      pricePaise: limitPricePaise,
      amountPaise: 0,
      balanceAfterPaise: updatedWallet.balancePaise,
      orderId: order._id,
      description: `Reserved ₹${toRupees(reservePaise).toFixed(2)} for pending LIMIT BUY ${qty} ${quote.symbol}`,
    });

    return {
      order,
      wallet: formatWallet(updatedWallet),
      idempotentReplay: false,
    };
  } catch (err) {
    await WalletModel.updateOne(
      { userId, reservedPaise: { $gte: reservePaise } },
      { $inc: { reservedPaise: -reservePaise } }
    );
    throw err;
  }
}

async function executeImmediateSell({ userId, quote, qty, orderType, idempotencyKey }) {
  const execPrice = quote.price;
  const execPricePaise = toPaise(execPrice);
  const proceedsPaise = execPricePaise * qty;

  // Atomic guard: available shares (qty - reservedQty) >= sell qty
  const preHolding = await HoldingsModel.findOneAndUpdate(
    {
      userId,
      name: quote.symbol,
      $expr: {
        $gte: [{ $subtract: ["$qty", { $ifNull: ["$reservedQty", 0] }] }, qty],
      },
    },
    { $inc: { qty: -qty } },
    { new: false }
  );

  if (!preHolding) {
    const rejectedOrder = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: execPrice,
      mode: "SELL",
      orderType,
      status: "REJECTED",
      rejectionReason: "Insufficient available shares in holdings.",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
    throw new TradingError(
      `Insufficient available ${quote.symbol} shares to sell.`,
      400,
      rejectedOrder
    );
  }

  try {
    const avgCostPaise = preHolding.avgPaise ?? toPaise(preHolding.avg);
    const realizedPnlDelta = (execPricePaise - avgCostPaise) * qty;

    const creditedWallet = await WalletModel.findOneAndUpdate(
      { userId },
      {
        $inc: {
          balancePaise: proceedsPaise,
          realizedPnlPaise: realizedPnlDelta,
        },
      },
      { new: true }
    );

    const remainingQty = preHolding.qty - qty;
    if (remainingQty <= 0 && (preHolding.reservedQty || 0) === 0) {
      await HoldingsModel.deleteOne({ _id: preHolding._id, qty: 0, reservedQty: 0 });
    }

    const order = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: execPrice,
      executedPrice: execPrice,
      executedAt: new Date(),
      mode: "SELL",
      orderType,
      status: "EXECUTED",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    await TransactionModel.create({
      userId,
      type: "SELL",
      symbol: quote.symbol,
      qty,
      pricePaise: execPricePaise,
      amountPaise: proceedsPaise,
      balanceAfterPaise: creditedWallet.balancePaise,
      orderId: order._id,
      description: `Sold ${qty} ${quote.symbol} @ ₹${execPrice.toFixed(2)}`,
    });

    await recordPortfolioSnapshot(userId);

    return {
      order,
      wallet: formatWallet(creditedWallet),
      idempotentReplay: false,
    };
  } catch (err) {
    // Compensate holding quantity if wallet/order write fails
    await HoldingsModel.updateOne({ _id: preHolding._id }, { $inc: { qty } });
    throw err;
  }
}

async function placePendingLimitSell({ userId, quote, qty, limitPrice, idempotencyKey }) {
  const lockedHolding = await HoldingsModel.findOneAndUpdate(
    {
      userId,
      name: quote.symbol,
      $expr: {
        $gte: [{ $subtract: ["$qty", { $ifNull: ["$reservedQty", 0] }] }, qty],
      },
    },
    { $inc: { reservedQty: qty } },
    { new: true }
  );

  if (!lockedHolding) {
    const rejectedOrder = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: limitPrice,
      mode: "SELL",
      orderType: "LIMIT",
      status: "REJECTED",
      rejectionReason: "Insufficient available shares to place limit sell order.",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
    throw new TradingError(
      `Insufficient available ${quote.symbol} shares to place limit sell.`,
      400,
      rejectedOrder
    );
  }

  try {
    const order = await OrdersModel.create({
      userId,
      name: quote.symbol,
      qty,
      price: limitPrice,
      mode: "SELL",
      orderType: "LIMIT",
      status: "PENDING",
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    const wallet = await WalletModel.findOne({ userId });
    return {
      order,
      wallet: formatWallet(wallet),
      idempotentReplay: false,
    };
  } catch (err) {
    await HoldingsModel.updateOne(
      { _id: lockedHolding._id, reservedQty: { $gte: qty } },
      { $inc: { reservedQty: -qty } }
    );
    throw err;
  }
}

async function cancelOrder(userId, orderId) {
  // Atomically claim the PENDING -> CANCELLED transition so concurrent cancels cannot double-release
  const cancelledOrder = await OrdersModel.findOneAndUpdate(
    { _id: orderId, userId, status: "PENDING" },
    { $set: { status: "CANCELLED" } },
    { new: true }
  );

  if (!cancelledOrder) {
    const existing = await OrdersModel.findOne({ _id: orderId, userId });
    if (!existing) {
      throw new TradingError("Order not found.", 404);
    }
    throw new TradingError(`Only PENDING orders can be cancelled (current status: ${existing.status}).`, 400);
  }

  let wallet = await WalletModel.findOne({ userId });

  if (cancelledOrder.mode === "BUY" && cancelledOrder.reservedPaise > 0) {
    wallet = await WalletModel.findOneAndUpdate(
      { userId, reservedPaise: { $gte: cancelledOrder.reservedPaise } },
      { $inc: { reservedPaise: -cancelledOrder.reservedPaise } },
      { new: true }
    );

    await TransactionModel.create({
      userId,
      type: "RELEASE",
      symbol: cancelledOrder.name,
      qty: cancelledOrder.qty,
      amountPaise: 0,
      balanceAfterPaise: wallet.balancePaise,
      orderId: cancelledOrder._id,
      description: `Released ₹${toRupees(cancelledOrder.reservedPaise).toFixed(2)} from cancelled BUY ${cancelledOrder.name}`,
    });
  } else if (cancelledOrder.mode === "SELL") {
    await HoldingsModel.findOneAndUpdate(
      { userId, name: cancelledOrder.name, reservedQty: { $gte: cancelledOrder.qty } },
      { $inc: { reservedQty: -cancelledOrder.qty } }
    );
  }

  return {
    order: cancelledOrder,
    wallet: formatWallet(wallet),
  };
}

async function resetPortfolio(userId, confirm) {
  if (confirm !== true) {
    throw new TradingError("Explicit confirmation (confirm: true) is required to reset portfolio.", 400);
  }

  await ensureWalletInitialized(userId);

  await Promise.all([
    HoldingsModel.deleteMany({ userId }),
    PositionsModel.deleteMany({ userId }),
    OrdersModel.deleteMany({ userId }),
    PortfolioSnapshotModel.deleteMany({ userId }),
  ]);

  const resetWallet = await WalletModel.findOneAndUpdate(
    { userId },
    {
      $set: {
        balancePaise: INITIAL_VIRTUAL_BALANCE_PAISE,
        reservedPaise: 0,
        realizedPnlPaise: 0,
        initialGrantIssued: true,
      },
    },
    { new: true }
  );

  await TransactionModel.create({
    userId,
    type: "RESET",
    amountPaise: INITIAL_VIRTUAL_BALANCE_PAISE,
    balanceAfterPaise: INITIAL_VIRTUAL_BALANCE_PAISE,
    description: "Virtual portfolio reset to ₹1,00,000.00",
  });

  await recordPortfolioSnapshot(userId);

  return {
    wallet: formatWallet(resetWallet),
  };
}

module.exports = {
  TradingError,
  placeOrder,
  cancelOrder,
  resetPortfolio,
};
