const { describe, it, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");

const tradingEngine = require("../services/tradingEngine");
const marketDataService = require("../services/marketDataService");
const { WalletModel } = require("../model/WalletModel");
const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { TransactionModel } = require("../model/TransactionModel");
const { PortfolioSnapshotModel } = require("../model/PortfolioSnapshotModel");

describe("Paper Trading Engine & P&L Calculations", () => {
  const userId = "507f1f77bcf86cd799439011";

  const origWalletUpdate = WalletModel.findOneAndUpdate;
  const origWalletFindOne = WalletModel.findOne;
  const origWalletUpdateOne = WalletModel.updateOne;
  const origHoldingFindOne = HoldingsModel.findOne;
  const origHoldingFind = HoldingsModel.find;
  const origHoldingCreate = HoldingsModel.create;
  const origHoldingFindOneAndUpdate = HoldingsModel.findOneAndUpdate;
  const origHoldingDeleteOne = HoldingsModel.deleteOne;
  const origOrderFindOne = OrdersModel.findOne;
  const origOrderCreate = OrdersModel.create;
  const origOrderFindOneAndUpdate = OrdersModel.findOneAndUpdate;
  const origTxCreate = TransactionModel.create;
  const origSnapCreate = PortfolioSnapshotModel.create;

  let wallet;
  let holdings;
  let orders;
  let transactions;
  let idSeq;

  beforeEach(() => {
    wallet = {
      userId,
      balancePaise: 10000000, // ₹1,00,000
      reservedPaise: 0,
      realizedPnlPaise: 0,
      initialGrantIssued: true,
    };
    holdings = [];
    orders = [];
    transactions = [];
    idSeq = 1;

    WalletModel.findOne = async () => wallet;
    WalletModel.updateOne = async (_filter, upd) => {
      if (upd.$inc?.balancePaise) wallet.balancePaise += upd.$inc.balancePaise;
      if (upd.$inc?.reservedPaise) wallet.reservedPaise += upd.$inc.reservedPaise;
    };
    WalletModel.findOneAndUpdate = async (filter, update) => {
      if (update.$setOnInsert) {
        return { value: wallet, lastErrorObject: { updatedExisting: true } };
      }
      // Simulate atomic $expr available balance check
      if (filter.$expr?.$gte) {
        const required = filter.$expr.$gte[1];
        const available = wallet.balancePaise - wallet.reservedPaise;
        if (available < required) return null;
      }
      if (filter.reservedPaise?.$gte && wallet.reservedPaise < filter.reservedPaise.$gte) {
        return null;
      }
      if (update.$inc?.balancePaise) wallet.balancePaise += update.$inc.balancePaise;
      if (update.$inc?.reservedPaise) wallet.reservedPaise += update.$inc.reservedPaise;
      if (update.$inc?.realizedPnlPaise) wallet.realizedPnlPaise += update.$inc.realizedPnlPaise;
      return wallet;
    };

    HoldingsModel.find = async () => holdings;
    HoldingsModel.findOne = async (filter) =>
      holdings.find((h) => h.name === filter.name) || null;
    HoldingsModel.create = async (doc) => {
      const h = {
        ...doc,
        _id: `h-${idSeq++}`,
        save: async () => h,
      };
      holdings.push(h);
      return h;
    };
    HoldingsModel.findOneAndUpdate = async (filter, update, opts = {}) => {
      const h = holdings.find((item) => item.name === filter.name);
      if (!h) return null;
      if (filter.$expr?.$gte) {
        const requiredQty = filter.$expr.$gte[1];
        const availableQty = h.qty - (h.reservedQty || 0);
        if (availableQty < requiredQty) return null;
      }
      const snapshot = { ...h };
      if (update.$inc?.qty) h.qty += update.$inc.qty;
      if (update.$inc?.reservedQty) h.reservedQty += update.$inc.reservedQty;
      return opts.new === false ? snapshot : h;
    };
    HoldingsModel.deleteOne = async (filter) => {
      holdings = holdings.filter((h) => h._id !== filter._id);
    };

    OrdersModel.findOne = async (filter) => {
      if (filter.idempotencyKey) {
        return orders.find((o) => o.idempotencyKey === filter.idempotencyKey) || null;
      }
      return orders.find((o) => o._id === filter._id) || null;
    };
    OrdersModel.create = async (doc) => {
      const ord = { ...doc, _id: `ord-${idSeq++}` };
      orders.push(ord);
      return ord;
    };
    OrdersModel.findOneAndUpdate = async (filter, update) => {
      const ord = orders.find((o) => o._id === filter._id && o.status === filter.status);
      if (!ord) return null;
      if (update.$set) Object.assign(ord, update.$set);
      return ord;
    };

    TransactionModel.create = async (doc) => {
      transactions.push(doc);
      return doc;
    };
    PortfolioSnapshotModel.create = async (doc) => doc;
  });

  after(() => {
    WalletModel.findOneAndUpdate = origWalletUpdate;
    WalletModel.findOne = origWalletFindOne;
    WalletModel.updateOne = origWalletUpdateOne;
    HoldingsModel.findOne = origHoldingFindOne;
    HoldingsModel.find = origHoldingFind;
    HoldingsModel.create = origHoldingCreate;
    HoldingsModel.findOneAndUpdate = origHoldingFindOneAndUpdate;
    HoldingsModel.deleteOne = origHoldingDeleteOne;
    OrdersModel.findOne = origOrderFindOne;
    OrdersModel.create = origOrderCreate;
    OrdersModel.findOneAndUpdate = origOrderFindOneAndUpdate;
    TransactionModel.create = origTxCreate;
    PortfolioSnapshotModel.create = origSnapCreate;
  });

  it("rejects invalid order quantities and unknown stock symbols", async () => {
    await assert.rejects(
      () => tradingEngine.placeOrder(userId, { name: "INFY", qty: 0, mode: "BUY" }),
      { status: 400 }
    );
    await assert.rejects(
      () => tradingEngine.placeOrder(userId, { name: "INFY", qty: -3, mode: "BUY" }),
      { status: 400 }
    );
    await assert.rejects(
      () => tradingEngine.placeOrder(userId, { name: "INFY", qty: 1.5, mode: "BUY" }),
      { status: 400 }
    );
    await assert.rejects(
      () => tradingEngine.placeOrder(userId, { name: "UNKNOWN", qty: 1, mode: "BUY" }),
      { status: 400 }
    );
  });

  it("executes BUY and SELL orders, updates weighted avg & realized P&L", async () => {
    const infyPrice = marketDataService.getStockQuote("INFY").price; // 1892.45

    const buyRes = await tradingEngine.placeOrder(userId, {
      name: "INFY",
      qty: 4,
      mode: "BUY",
      orderType: "MARKET",
    });

    assert.equal(buyRes.order.status, "EXECUTED");
    assert.equal(holdings[0].qty, 4);
    assert.equal(holdings[0].avg, infyPrice);
    assert.equal(buyRes.wallet.balance, Number((100000 - infyPrice * 4).toFixed(2)));

    // Simulate lower average basis to verify realized P&L math on SELL
    holdings[0].avg = 1800;
    holdings[0].avgPaise = 180000;

    const sellRes = await tradingEngine.placeOrder(userId, {
      name: "INFY",
      qty: 2,
      mode: "SELL",
      orderType: "MARKET",
    });

    assert.equal(sellRes.order.status, "EXECUTED");
    assert.equal(holdings[0].qty, 2);
    // Realized P&L = (1892.45 - 1800) * 2 = 184.90
    assert.equal(sellRes.wallet.realizedPnl, 184.9);
  });

  it("blocks orders with insufficient balance or insufficient holdings", async () => {
    await assert.rejects(
      () => tradingEngine.placeOrder(userId, { name: "MARUTI", qty: 50, mode: "BUY" }),
      (err) => err.status === 400 && err.order.status === "REJECTED"
    );

    await assert.rejects(
      () => tradingEngine.placeOrder(userId, { name: "INFY", qty: 5, mode: "SELL" }),
      (err) => err.status === 400 && err.order.status === "REJECTED"
    );
  });

  it("prevents duplicate order execution using idempotencyKey", async () => {
    const first = await tradingEngine.placeOrder(userId, {
      name: "INFY",
      qty: 2,
      mode: "BUY",
      idempotencyKey: "dup-key-1",
    });
    const second = await tradingEngine.placeOrder(userId, {
      name: "INFY",
      qty: 2,
      mode: "BUY",
      idempotencyKey: "dup-key-1",
    });

    assert.equal(first.idempotentReplay, false);
    assert.equal(second.idempotentReplay, true);
    assert.equal(holdings[0].qty, 2);
  });

  it("prevents negative balance under concurrent BUY requests", async () => {
    // MARUTI is ₹11,420 -> 5 shares = ₹57,100; wallet has ₹1,00,000 so only 1 of 3 can fill
    const outcomes = await Promise.allSettled([
      tradingEngine.placeOrder(userId, { name: "MARUTI", qty: 5, mode: "BUY" }),
      tradingEngine.placeOrder(userId, { name: "MARUTI", qty: 5, mode: "BUY" }),
      tradingEngine.placeOrder(userId, { name: "MARUTI", qty: 5, mode: "BUY" }),
    ]);

    const fulfilled = outcomes.filter((o) => o.status === "fulfilled");
    assert.equal(fulfilled.length, 1);
    assert.ok(wallet.balancePaise >= 0);
  });

  it("reserves and releases funds/shares on limit order placement and cancellation", async () => {
    const limBuy = await tradingEngine.placeOrder(userId, {
      name: "RELIANCE",
      qty: 2,
      mode: "BUY",
      orderType: "LIMIT",
      price: 1000, // below current market price -> PENDING
    });
    assert.equal(limBuy.order.status, "PENDING");
    assert.equal(limBuy.wallet.reserved, 2000);
    assert.equal(limBuy.wallet.available, 98000);

    const cancelled = await tradingEngine.cancelOrder(userId, limBuy.order._id);
    assert.equal(cancelled.order.status, "CANCELLED");
    assert.equal(cancelled.wallet.reserved, 0);
    assert.equal(cancelled.wallet.available, 100000);

    // Immediate limit BUY when limitPrice >= marketPrice
    const instantLimBuy = await tradingEngine.placeOrder(userId, {
      name: "INFY",
      qty: 1,
      mode: "BUY",
      orderType: "LIMIT",
      price: 5000,
    });
    assert.equal(instantLimBuy.order.status, "EXECUTED");
  });
});
