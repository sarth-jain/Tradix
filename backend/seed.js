require("dotenv").config();

const mongoose = require("mongoose");
const { MONGO_URL } = require("./config/env");
const { UsersModel } = require("./model/UsersModel");
const { UserPreferencesModel } = require("./model/UserPreferencesModel");
const { WatchlistModel } = require("./model/WatchlistModel");
const { PriceAlertModel } = require("./model/PriceAlertModel");
const { TradingJournalModel } = require("./model/TradingJournalModel");
const { ensureWalletInitialized } = require("./services/walletService");
const tradingEngine = require("./services/tradingEngine");

const DEMO_USER = {
  name: "Demo Trader",
  email: "demo@tradix.in",
  phone: "9876543210",
  pan: "ABCDE1234F",
  password: process.env.DEMO_USER_PASSWORD || "Demo@1234",
};

async function seed() {
  if (!MONGO_URL) {
    console.error("MONGO_URL is not set in backend/.env. Cannot seed database.");
    process.exit(1);
  }

  await mongoose.connect(MONGO_URL);
  console.log("Connected to MongoDB for seeding...");

  let user = await UsersModel.findOne({ email: DEMO_USER.email });
  if (!user) {
    user = await UsersModel.register(
      new UsersModel({
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        phone: DEMO_USER.phone,
        pan: DEMO_USER.pan,
      }),
      DEMO_USER.password
    );
    console.log(`Created demo user: ${DEMO_USER.email}`);
  } else {
    console.log(`Demo user already exists: ${DEMO_USER.email}`);
  }

  await ensureWalletInitialized(user._id);

  await UserPreferencesModel.findOneAndUpdate(
    { userId: user._id },
    { $setOnInsert: { userId: user._id, theme: "dark", defaultOrderType: "MARKET", aiPortfolioConsent: true } },
    { upsert: true, new: true }
  );

  // Place sample trades idempotently
  const sampleTrades = [
    { name: "RELIANCE", qty: 5, mode: "BUY", orderType: "MARKET", idempotencyKey: "seed-rel-buy-1" },
    { name: "TCS", qty: 2, mode: "BUY", orderType: "MARKET", idempotencyKey: "seed-tcs-buy-1" },
    { name: "HDFCBANK", qty: 4, mode: "BUY", orderType: "MARKET", idempotencyKey: "seed-hdfc-buy-1" },
    { name: "INFY", qty: 3, mode: "BUY", orderType: "MARKET", idempotencyKey: "seed-infy-buy-1" },
  ];

  for (const trade of sampleTrades) {
    await tradingEngine.placeOrder(user._id, trade);
  }
  console.log("Sample trades verified/seeded.");

  const defaultLists = [
    { name: "Core Nifty Picks", symbols: ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK"] },
    { name: "Auto & Metals Watch", symbols: ["MARUTI", "M&M", "TATAMOTORS", "TATASTEEL"] },
  ];

  for (const wl of defaultLists) {
    await WatchlistModel.findOneAndUpdate(
      { userId: user._id, name: wl.name },
      { $setOnInsert: { userId: user._id, name: wl.name, symbols: wl.symbols } },
      { upsert: true }
    );
  }
  console.log("Sample watchlists verified/seeded.");

  const existingAlerts = await PriceAlertModel.countDocuments({ userId: user._id });
  if (existingAlerts === 0) {
    await PriceAlertModel.create([
      { userId: user._id, symbol: "RELIANCE", condition: "ABOVE", targetPrice: 1350, status: "ACTIVE" },
      { userId: user._id, symbol: "INFY", condition: "BELOW", targetPrice: 1850, status: "ACTIVE" },
    ]);
    console.log("Sample price alerts seeded.");
  }

  const existingJournal = await TradingJournalModel.countDocuments({ userId: user._id });
  if (existingJournal === 0) {
    await TradingJournalModel.create([
      {
        userId: user._id,
        symbol: "INFY",
        side: "BUY",
        tradeDate: new Date(Date.now() - 3 * 86400000),
        quantity: 3,
        entryPrice: 1840,
        exitPrice: 1892.45,
        reason: "IT sector bounce near 50-day support",
        notes: "Held cleanly through intraday volatility.",
        strategyTags: ["Swing", "Support"],
        outcome: "WIN",
      },
      {
        userId: user._id,
        symbol: "TCS",
        side: "BUY",
        tradeDate: new Date(),
        quantity: 2,
        entryPrice: 4125.8,
        reason: "Long-term large-cap IT allocation",
        notes: "Monitoring quarterly momentum.",
        strategyTags: ["Positional", "LargeCap"],
        outcome: "OPEN",
      },
    ]);
    console.log("Sample trading journal entries seeded.");
  }

  await mongoose.disconnect();
  console.log("Seeding complete.");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
