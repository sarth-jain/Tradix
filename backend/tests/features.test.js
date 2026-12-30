const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const { app } = require("../index");
const { signAuthToken } = require("../middleware/auth");
const { WatchlistModel } = require("../model/WatchlistModel");
const { PriceAlertModel } = require("../model/PriceAlertModel");
const { NotificationModel } = require("../model/NotificationModel");
const { TradingJournalModel } = require("../model/TradingJournalModel");
const { UserPreferencesModel } = require("../model/UserPreferencesModel");
const alertService = require("../services/alertService");
const aiService = require("../services/aiService");
const analyticsService = require("../services/analyticsService");

function requestJson(port, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (body !== null) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const req = http.request({ hostname: "127.0.0.1", port, path, method, headers }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode, body: data ? JSON.parse(data) : null }));
    });
    req.on("error", reject);
    if (body !== null) req.write(JSON.stringify(body));
    req.end();
  });
}

describe("Watchlists, Price Alerts, Trading Journal & AI Fallback", () => {
  let server;
  let port;
  const userId = "507f1f77bcf86cd799439011";
  const token = signAuthToken({ _id: userId, email: "demo@tradix.in", name: "Demo" });

  const origWlCount = WatchlistModel.countDocuments;
  const origWlFind = WatchlistModel.find;
  const origWlCreate = WatchlistModel.create;
  const origWlUpdate = WatchlistModel.findOneAndUpdate;
  const origWlDelete = WatchlistModel.findOneAndDelete;

  const origAlertFind = PriceAlertModel.find;
  const origAlertUpdate = PriceAlertModel.findOneAndUpdate;
  const origNotifCreate = NotificationModel.create;

  const origJournalFind = TradingJournalModel.find;
  const origJournalCreate = TradingJournalModel.create;
  const origJournalFindOne = TradingJournalModel.findOne;
  const origJournalDelete = TradingJournalModel.findOneAndDelete;

  const origPrefsFindOne = UserPreferencesModel.findOne;
  const origAnalytics = analyticsService.getPortfolioAnalytics;

  let watchlists;
  let journals;

  before(() => {
    server = app.listen(0);
    port = server.address().port;
  });

  after(async () => {
    WatchlistModel.countDocuments = origWlCount;
    WatchlistModel.find = origWlFind;
    WatchlistModel.create = origWlCreate;
    WatchlistModel.findOneAndUpdate = origWlUpdate;
    WatchlistModel.findOneAndDelete = origWlDelete;
    PriceAlertModel.find = origAlertFind;
    PriceAlertModel.findOneAndUpdate = origAlertUpdate;
    NotificationModel.create = origNotifCreate;
    TradingJournalModel.find = origJournalFind;
    TradingJournalModel.create = origJournalCreate;
    TradingJournalModel.findOne = origJournalFindOne;
    TradingJournalModel.findOneAndDelete = origJournalDelete;
    UserPreferencesModel.findOne = origPrefsFindOne;
    analyticsService.getPortfolioAnalytics = origAnalytics;
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    watchlists = [{ _id: "wl-1", userId, name: "My Watchlist", symbols: ["INFY"] }];
    journals = [];
  });

  it("manages custom watchlists (create, add/remove stock, delete)", async () => {
    WatchlistModel.countDocuments = async () => watchlists.length;
    WatchlistModel.find = () => ({ sort: async () => watchlists });
    WatchlistModel.create = async (doc) => {
      const created = { ...doc, _id: `wl-${watchlists.length + 1}` };
      watchlists.push(created);
      return created;
    };
    WatchlistModel.findOneAndUpdate = async (filter, update) => {
      const wl = watchlists.find((w) => w._id === filter._id && w.userId === filter.userId);
      if (!wl) return null;
      if (update.$addToSet?.symbols && !wl.symbols.includes(update.$addToSet.symbols)) {
        wl.symbols.push(update.$addToSet.symbols);
      }
      if (update.$pull?.symbols) {
        wl.symbols = wl.symbols.filter((s) => s !== update.$pull.symbols);
      }
      return wl;
    };
    WatchlistModel.findOneAndDelete = async (filter) => {
      const idx = watchlists.findIndex((w) => w._id === filter._id && w.userId === filter.userId);
      if (idx === -1) return null;
      return watchlists.splice(idx, 1)[0];
    };

    const created = await requestJson(port, "POST", "/api/watchlists", { name: "IT Leaders" }, token);
    assert.equal(created.status, 201);
    const wlId = created.body.watchlist.id;

    const added = await requestJson(
      port,
      "POST",
      `/api/watchlists/${wlId}/stocks`,
      { symbol: "TCS" },
      token
    );
    assert.equal(added.status, 200);
    assert.deepEqual(added.body.watchlist.symbols, ["TCS"]);

    const removed = await requestJson(
      port,
      "DELETE",
      `/api/watchlists/${wlId}/stocks/TCS`,
      null,
      token
    );
    assert.equal(removed.status, 200);
    assert.deepEqual(removed.body.watchlist.symbols, []);

    const deleted = await requestJson(port, "DELETE", `/api/watchlists/${wlId}`, null, token);
    assert.equal(deleted.status, 200);
  });

  it("triggers price alerts once and prevents duplicate notifications", async () => {
    let alertsState = [
      { _id: "al-1", userId, symbol: "RELIANCE", condition: "ABOVE", targetPrice: 1200, status: "ACTIVE" },
      { _id: "al-2", userId, symbol: "UNAVAILABLE_SYM", condition: "ABOVE", targetPrice: 10, status: "ACTIVE" },
    ];
    const emitted = [];

    PriceAlertModel.find = async (q) => alertsState.filter((a) => a.status === q.status);
    PriceAlertModel.findOneAndUpdate = async (filter, update) => {
      const target = alertsState.find((a) => a._id === filter._id && a.status === filter.status);
      if (!target) return null;
      Object.assign(target, update.$set);
      return target;
    };
    NotificationModel.create = async (doc) => {
      emitted.push(doc);
      return doc;
    };

    const run1 = await alertService.evaluateActiveAlerts(userId);
    assert.equal(run1.triggeredCount, 1);
    assert.equal(run1.skippedUnavailable, 1);
    assert.equal(emitted.length, 1);

    const run2 = await alertService.evaluateActiveAlerts(userId);
    assert.equal(run2.triggeredCount, 0);
    assert.equal(emitted.length, 1);
  });

  it("performs Trading Journal CRUD operations and calculates win rate", async () => {
    TradingJournalModel.find = () => ({ sort: async () => journals });
    TradingJournalModel.create = async (doc) => {
      const entry = { ...doc, _id: `j-${journals.length + 1}`, save: async () => entry };
      journals.push(entry);
      return entry;
    };
    TradingJournalModel.findOne = async (filter) =>
      journals.find((j) => j._id === filter._id && j.userId === filter.userId) || null;
    TradingJournalModel.findOneAndDelete = async (filter) => {
      const idx = journals.findIndex((j) => j._id === filter._id && j.userId === filter.userId);
      if (idx === -1) return null;
      return journals.splice(idx, 1)[0];
    };

    const c1 = await requestJson(
      port,
      "POST",
      "/api/journal",
      {
        symbol: "INFY",
        side: "BUY",
        quantity: 2,
        entryPrice: 1800,
        exitPrice: 1900,
        reason: "Breakout setup",
        strategyTags: "Breakout, Swing",
      },
      token
    );
    assert.equal(c1.status, 201);
    assert.equal(c1.body.entry.outcome, "WIN");
    assert.equal(c1.body.entry.pnl, 200);

    const list = await requestJson(port, "GET", "/api/journal", null, token);
    assert.equal(list.status, 200);
    assert.equal(list.body.summary.winRatePercent, 100);
    assert.equal(list.body.summary.netPnl, 200);

    const upd = await requestJson(
      port,
      "PUT",
      `/api/journal/${c1.body.entry.id}`,
      { exitPrice: 1750 },
      token
    );
    assert.equal(upd.status, 200);
    assert.equal(upd.body.entry.outcome, "LOSS");

    const del = await requestJson(port, "DELETE", `/api/journal/${c1.body.entry.id}`, null, token);
    assert.equal(del.status, 200);
  });

  it("handles external AI provider failure gracefully with demo fallback & enforces consent", async () => {
    UserPreferencesModel.findOne = async () => ({ aiPortfolioConsent: false });

    const denied = await requestJson(
      port,
      "POST",
      "/api/ai/chat",
      { message: "Summarize my portfolio", includePortfolio: true },
      token
    );
    assert.equal(denied.status, 403);

    const demoReply = await aiService.generateAiReply({
      userId,
      question: "Explain P/E ratio",
      includePortfolio: false,
    });
    assert.equal(demoReply.mode, "demo");
    assert.ok(demoReply.disclaimer.includes("Educational"));
  });
});
