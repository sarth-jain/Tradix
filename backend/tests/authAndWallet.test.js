const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const { app } = require("../index");
const { signAuthToken } = require("../middleware/auth");
const { sanitizeObject } = require("../middleware/sanitize");
const { UsersModel } = require("../model/UsersModel");
const { WalletModel } = require("../model/WalletModel");
const { TransactionModel } = require("../model/TransactionModel");
const { OrdersModel } = require("../model/OrdersModel");
const { ensureWalletInitialized } = require("../services/walletService");

function requestJson(port, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (body !== null) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const req = http.request({ hostname: "127.0.0.1", port, path, method, headers }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          body: data ? JSON.parse(data) : null,
        });
      });
    });
    req.on("error", reject);
    if (body !== null) req.write(JSON.stringify(body));
    req.end();
  });
}

describe("Auth, Wallet Initialization, Sanitization & Cross-User Isolation", () => {
  let server;
  let port;

  const origUsersRegister = UsersModel.register;
  const origUsersFindById = UsersModel.findById;
  const origWalletFindOneAndUpdate = WalletModel.findOneAndUpdate;
  const origTxCreate = TransactionModel.create;
  const origOrdersFind = OrdersModel.find;
  const origOrdersFindOne = OrdersModel.findOne;
  const origOrdersFindOneAndUpdate = OrdersModel.findOneAndUpdate;

  let wallets;
  let transactions;

  before(async () => {
    server = app.listen(0);
    port = server.address().port;
  });

  after(async () => {
    UsersModel.register = origUsersRegister;
    UsersModel.findById = origUsersFindById;
    WalletModel.findOneAndUpdate = origWalletFindOneAndUpdate;
    TransactionModel.create = origTxCreate;
    OrdersModel.find = origOrdersFind;
    OrdersModel.findOne = origOrdersFindOne;
    OrdersModel.findOneAndUpdate = origOrdersFindOneAndUpdate;
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    wallets = new Map();
    transactions = [];

    WalletModel.findOneAndUpdate = async (filter, update) => {
      const uid = String(filter.userId);
      const existed = wallets.has(uid);
      if (!existed) {
        wallets.set(uid, { ...update.$setOnInsert });
      }
      return {
        value: wallets.get(uid),
        lastErrorObject: { updatedExisting: existed },
      };
    };

    TransactionModel.create = async (doc) => {
      transactions.push(doc);
      return doc;
    };
  });

  it("blocks unauthorized API access with 401", async () => {
    const endpoints = [
      ["GET", "/api/auth/me"],
      ["GET", "/api/wallet"],
      ["GET", "/api/holdings"],
      ["GET", "/api/orders"],
      ["GET", "/api/portfolio/analytics"],
      ["GET", "/api/watchlists"],
      ["GET", "/api/alerts"],
      ["GET", "/api/journal"],
      ["POST", "/api/ai/chat"],
    ];

    for (const [method, path] of endpoints) {
      const res = await requestJson(port, method, path, method === "POST" ? {} : null);
      assert.equal(res.status, 401, `Expected 401 for ${method} ${path}`);
    }
  });

  it("registers a new user, signs JWT, and initializes ₹1,00,000 wallet", async () => {
    UsersModel.register = async (userDoc) => ({
      _id: "507f1f77bcf86cd799439011",
      name: userDoc.name,
      email: userDoc.email,
      phone: userDoc.phone,
      pan: userDoc.pan,
    });

    const res = await requestJson(port, "POST", "/api/auth/register", {
      name: "Alice Trader",
      email: "alice@tradix.in",
      phone: "9876543210",
      pan: "ABCDE1234F",
      password: "Password123",
    });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, "alice@tradix.in");
    assert.equal(res.body.wallet.balance, 100000);
    assert.equal(res.body.wallet.initialGrantIssued, true);
    assert.equal(transactions.length, 1);
    assert.equal(transactions[0].type, "INITIAL_GRANT");
  });

  it("issues ₹1,00,000 initial wallet grant exactly once even under repeated calls", async () => {
    await ensureWalletInitialized("user-1");
    await ensureWalletInitialized("user-1");
    await ensureWalletInitialized("user-1");

    const grants = transactions.filter((t) => t.userId === "user-1" && t.type === "INITIAL_GRANT");
    assert.equal(grants.length, 1);
  });

  it("logs in valid users and rejects missing credentials", async () => {
    const missing = await requestJson(port, "POST", "/api/auth/login", {
      email: "alice@tradix.in",
    });
    assert.equal(missing.status, 400);

    // Valid strategy check via /api/auth/me with signed JWT
    const token = signAuthToken({
      _id: "507f1f77bcf86cd799439011",
      email: "alice@tradix.in",
      name: "Alice Trader",
    });
    UsersModel.findById = async (id) => ({
      _id: id,
      name: "Alice Trader",
      email: "alice@tradix.in",
      phone: "9876543210",
      pan: "ABCDE1234F",
    });

    const me = await requestJson(port, "GET", "/api/auth/me", null, token);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, "alice@tradix.in");
  });

  it("enforces cross-user data isolation on orders", async () => {
    const userBToken = signAuthToken({
      _id: "507f1f77bcf86cd799439022",
      email: "bob@tradix.in",
      name: "Bob",
    });

    let queriedUserId = null;
    OrdersModel.find = (filter) => {
      queriedUserId = filter.userId;
      return { sort: async () => [] };
    };
    OrdersModel.findOneAndUpdate = async (filter) => {
      // Only returns if userId matches owner
      return filter.userId === "507f1f77bcf86cd799439011" ? { _id: filter._id } : null;
    };
    OrdersModel.findOne = async () => null;

    const listRes = await requestJson(port, "GET", "/api/orders", null, userBToken);
    assert.equal(listRes.status, 200);
    assert.equal(queriedUserId, "507f1f77bcf86cd799439022");

    const cancelOther = await requestJson(
      port,
      "POST",
      "/api/orders/507f1f77bcf86cd799439099/cancel",
      {},
      userBToken
    );
    assert.equal(cancelOther.status, 404);
  });

  it("strips MongoDB operator keys to prevent NoSQL injection", () => {
    const dirty = {
      email: { $ne: null },
      "nested.key": "bad",
      normal: "ok",
    };
    const clean = sanitizeObject(dirty);
    assert.deepEqual(clean, { email: {}, normal: "ok" });
  });
});
