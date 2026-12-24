const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");

async function getHoldings(req, res, next) {
  try {
    const holdings = await HoldingsModel.find({ userId: req.user.id }).sort({ name: 1 });
    return res.json(holdings);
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
    const { name, qty, price, mode } = req.body;
    const parsedQty = Number(qty);
    const parsedPrice = Number(price);

    if (
      !name ||
      !Number.isFinite(parsedQty) ||
      parsedQty <= 0 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !["BUY", "SELL"].includes(mode)
    ) {
      return res.status(400).json({ message: "Invalid order parameters." });
    }

    const newOrder = new OrdersModel({
      userId: req.user.id,
      name: String(name).trim().toUpperCase(),
      qty: parsedQty,
      price: parsedPrice,
      mode,
    });

    await newOrder.save();

    return res.status(201).json({ message: "Order saved!", order: newOrder });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHoldings,
  getPositions,
  getOrders,
  createOrder,
};
